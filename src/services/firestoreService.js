import {
  collection,
  doc,
  getDoc,
  getDocs,
  getCountFromServer,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  increment,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { limparTexto, LIMITES } from '../lib/validation';

/**
 * Acesso ao Firestore.
 *
 * Correções em relação à versão anterior:
 *
 *  1. BUG: as funções recebiam um parâmetro chamado `limit`, que sombreava
 *     a função `limit` importada do SDK. Chamar `getAllTheories('all', 10)`
 *     executava `limit(10)` sobre o número 10 e lançava
 *     "limit is not a function". Na prática nenhuma consulta com limite
 *     funcionava. O parâmetro agora se chama `max`.
 *
 *  2. Contadores usavam read-then-write (`likesCount: valor + 1`). Duas
 *     pessoas curtindo ao mesmo tempo faziam uma sobrescrever a outra e a
 *     contagem ficava errada para sempre. Agora usam `increment()`, que é
 *     resolvido atomicamente pelo servidor.
 *
 *  3. As estatísticas liam a coleção `theories` INTEIRA cinco vezes por
 *     visita à Home (uma por métrica). Com 500 posts isso são 2500
 *     leituras cobradas a cada carregamento. Agora usa
 *     `getCountFromServer()`, que custa 1 leitura por agregação.
 */

// ---------------------------------------------------------------- utilidades

/** Converte Timestamp do Firestore em Date, tolerando documentos antigos. */
function paraData(valor) {
  if (!valor) return null;
  if (typeof valor.toDate === 'function') return valor.toDate();
  if (valor instanceof Date) return valor;
  const parsed = new Date(valor);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Normaliza um snapshot de documento em objeto de aplicação. */
function normalizar(snapshot) {
  const dados = snapshot.data();
  return {
    id: snapshot.id,
    ...dados,
    createdAt: paraData(dados.createdAt),
    updatedAt: paraData(dados.updatedAt),
  };
}

/**
 * Envolve uma operação com log consistente.
 * Relança o erro: quem chamou é que decide o que mostrar na tela. Engolir
 * o erro aqui faria a interface exibir "0 resultados" quando na verdade a
 * consulta falhou.
 */
async function executar(rotulo, operacao) {
  try {
    return await operacao();
  } catch (error) {
    console.error(`[firestore] ${rotulo}:`, error);
    throw error;
  }
}

// ------------------------------------------------------------------- usuários

export const userService = {
  async getUser(userId) {
    return executar('getUser', async () => {
      const snap = await getDoc(doc(db, 'users', userId));
      return snap.exists() ? normalizar(snap) : null;
    });
  },

  /**
   * Atualiza o perfil. Só os campos abaixo são aceitos — a lista existe
   * para o cliente nunca tentar escrever algo que as regras rejeitariam,
   * o que derrubaria a escrita inteira.
   */
  async updateUser(userId, dados) {
    return executar('updateUser', async () => {
      const permitidos = {};

      if (typeof dados.bio === 'string') {
        permitidos.bio = limparTexto(dados.bio).slice(0, LIMITES.bio.max);
      }
      if (typeof dados.location === 'string') {
        permitidos.location = limparTexto(dados.location).slice(0, LIMITES.local.max);
      }
      if (typeof dados.favoriteCharacter === 'string') {
        permitidos.favoriteCharacter = dados.favoriteCharacter;
      }
      if (typeof dados.username === 'string') {
        const nome = limparTexto(dados.username);
        permitidos.username = nome;
        permitidos.usernameLower = nome.toLowerCase();
      }

      permitidos.updatedAt = serverTimestamp();

      await updateDoc(doc(db, 'users', userId), permitidos);
      return permitidos;
    });
  },
};

// --------------------------------------------------------------------- posts

const CATEGORIAS_VALIDAS = [
  'characters',
  'evas',
  'plot',
  'symbolism',
  'endings',
  'theories',
  'analysis',
];

export const theoryService = {
  /**
   * Lista posts com paginação por cursor.
   *
   * @param {object}  opcoes
   * @param {string}  opcoes.categoria  'all' ou uma das CATEGORIAS_VALIDAS.
   * @param {'recentes'|'populares'} opcoes.ordem
   * @param {number}  opcoes.max        Quantidade por página.
   * @param {object}  opcoes.cursor     Último DocumentSnapshot da página anterior.
   *
   * Devolve `{ itens, cursor, acabou }`. O cursor é passado de volta na
   * chamada seguinte — é assim que se pagina no Firestore sem `offset`,
   * que não existe e seria cobrado como leitura de tudo que foi pulado.
   */
  async listar({ categoria = 'all', ordem = 'recentes', max = 12, cursor = null } = {}) {
    return executar('listar posts', async () => {
      const campoOrdem = ordem === 'populares' ? 'likesCount' : 'createdAt';

      const clausulas = [];
      if (categoria !== 'all' && CATEGORIAS_VALIDAS.includes(categoria)) {
        clausulas.push(where('category', '==', categoria));
      }
      clausulas.push(orderBy(campoOrdem, 'desc'));
      if (cursor) clausulas.push(startAfter(cursor));
      clausulas.push(limit(max));

      const snap = await getDocs(query(collection(db, 'theories'), ...clausulas));

      return {
        itens: snap.docs.map(normalizar),
        cursor: snap.docs.at(-1) ?? null,
        acabou: snap.docs.length < max,
      };
    });
  },

  /** Posts em destaque da Home: os mais curtidos. */
  async getDestaques(max = 6) {
    return executar('getDestaques', async () => {
      const snap = await getDocs(
        query(collection(db, 'theories'), orderBy('likesCount', 'desc'), limit(max))
      );
      return snap.docs.map(normalizar);
    });
  },

  async getById(theoryId) {
    return executar('getById', async () => {
      const snap = await getDoc(doc(db, 'theories', theoryId));
      return snap.exists() ? normalizar(snap) : null;
    });
  },

  async getDoAutor(userId, max = 20) {
    return executar('getDoAutor', async () => {
      const snap = await getDocs(
        query(
          collection(db, 'theories'),
          where('authorId', '==', userId),
          orderBy('createdAt', 'desc'),
          limit(max)
        )
      );
      return snap.docs.map(normalizar);
    });
  },

  /**
   * Cria um post.
   *
   * Os contadores nascem em zero e o `createdAt` vem do servidor — as
   * regras exigem exatamente isso, então enviar qualquer outra coisa faz
   * a escrita ser rejeitada.
   */
  async criar({ title, content, category, authorId, authorName }) {
    return executar('criar post', async () => {
      const titulo = limparTexto(title);
      const corpo = limparTexto(content);

      const ref = await addDoc(collection(db, 'theories'), {
        title: titulo,
        content: corpo,
        excerpt: corpo.slice(0, 180),
        category: CATEGORIAS_VALIDAS.includes(category) ? category : 'theories',
        authorId,
        authorName,
        authorInitial: (authorName?.charAt(0) || 'P').toUpperCase(),
        likes: [],
        likesCount: 0,
        commentsCount: 0,
        views: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return ref.id;
    });
  },

  async atualizar(theoryId, { title, content, category }) {
    return executar('atualizar post', async () => {
      const corpo = limparTexto(content);
      await updateDoc(doc(db, 'theories', theoryId), {
        title: limparTexto(title),
        content: corpo,
        excerpt: corpo.slice(0, 180),
        category,
        updatedAt: serverTimestamp(),
      });
    });
  },

  async excluir(theoryId) {
    return executar('excluir post', () => deleteDoc(doc(db, 'theories', theoryId)));
  },

  /**
   * Alterna a curtida.
   *
   * Grava em dois lugares, num batch atômico:
   *   - `theories/{id}/likes/{uid}` — fonte de verdade, um doc por pessoa.
   *     Permite recontar tudo do zero se o contador dessincronizar.
   *   - `theories/{id}.likesCount`  — o número exibido, via increment().
   *
   * O `jaCurtido` vem de quem chamou (que já tem o array em mãos), para
   * não gastar uma leitura extra só para descobrir o estado atual.
   */
  async alternarCurtida(theoryId, userId, jaCurtido) {
    return executar('alternar curtida', async () => {
      const batch = writeBatch(db);
      const postRef = doc(db, 'theories', theoryId);
      const curtidaRef = doc(db, 'theories', theoryId, 'likes', userId);

      if (jaCurtido) {
        batch.delete(curtidaRef);
        batch.update(postRef, {
          likes: arrayRemove(userId),
          likesCount: increment(-1),
        });
      } else {
        batch.set(curtidaRef, { userId, createdAt: serverTimestamp() });
        batch.update(postRef, {
          likes: arrayUnion(userId),
          likesCount: increment(1),
        });
      }

      await batch.commit();
      return !jaCurtido;
    });
  },

  /**
   * Incrementa visualizações. Falha em silêncio de propósito: se a regra
   * bloquear ou a rede cair, contar view é irrelevante perto de quebrar a
   * leitura do post para o usuário.
   */
  async registrarVisualizacao(theoryId) {
    try {
      await updateDoc(doc(db, 'theories', theoryId), { views: increment(1) });
    } catch (error) {
      console.debug('[firestore] visualização não registrada:', error.code);
    }
  },

  // ------------------------------------------------------------ comentários

  async getComentarios(theoryId, max = 50) {
    return executar('getComentarios', async () => {
      const snap = await getDocs(
        query(
          collection(db, 'theories', theoryId, 'comments'),
          orderBy('createdAt', 'desc'),
          limit(max)
        )
      );
      return snap.docs.map(normalizar);
    });
  },

  async comentar(theoryId, { content, authorId, authorName }) {
    return executar('comentar', async () => {
      const texto = limparTexto(content);
      const batch = writeBatch(db);

      const comentarioRef = doc(collection(db, 'theories', theoryId, 'comments'));
      batch.set(comentarioRef, {
        content: texto,
        authorId,
        authorName,
        authorInitial: (authorName?.charAt(0) || 'P').toUpperCase(),
        createdAt: serverTimestamp(),
      });

      batch.update(doc(db, 'theories', theoryId), {
        commentsCount: increment(1),
      });

      await batch.commit();
      return comentarioRef.id;
    });
  },

  /** Marca que o usuário já viu/curtiu — usado para hidratar a UI. */
  async curtiu(theoryId, userId) {
    const snap = await getDoc(doc(db, 'theories', theoryId, 'likes', userId));
    return snap.exists();
  },
};

// -------------------------------------------------------------- estatísticas

export const statsService = {
  /**
   * Números da Home.
   *
   * `getCountFromServer` faz a contagem no servidor e devolve só o total,
   * custando 1 leitura por agregação em vez de 1 por documento. Antes
   * isso aqui baixava a coleção inteira cinco vezes seguidas.
   *
   * As somas (curtidas/comentários totais) não têm agregação nativa de
   * SUM no SDK web em todos os planos, então lemos uma amostra dos posts
   * mais recentes. É uma estimativa — e está rotulada como tal na
   * interface. Para número exato, o caminho é manter um documento
   * `stats/global` atualizado por Cloud Function.
   */
  async getResumo({ amostra = 100 } = {}) {
    return executar('getResumo', async () => {
      const posts = collection(db, 'theories');

      const [usuarios, totalPosts, recentes] = await Promise.all([
        getCountFromServer(collection(db, 'users')),
        getCountFromServer(posts),
        getDocs(query(posts, orderBy('createdAt', 'desc'), limit(amostra))),
      ]);

      let curtidas = 0;
      let comentarios = 0;
      let visualizacoes = 0;
      let ultimaSemana = 0;

      const corte = Date.now() - 7 * 24 * 60 * 60 * 1000;

      recentes.forEach((snap) => {
        const d = snap.data();
        curtidas += d.likesCount ?? 0;
        comentarios += d.commentsCount ?? 0;
        visualizacoes += d.views ?? 0;

        const criado = paraData(d.createdAt);
        if (criado && criado.getTime() >= corte) ultimaSemana += 1;
      });

      const total = totalPosts.data().count;

      return {
        usuarios: usuarios.data().count,
        posts: total,
        curtidas,
        comentarios,
        visualizacoes,
        ultimaSemana,
        // Sinaliza que as somas vieram de amostra, não da coleção toda.
        estimado: total > amostra,
      };
    });
  },
};

/**
 * Repara `likesCount` a partir da subcoleção `likes`, que é a fonte de
 * verdade. Só admins conseguem rodar (as regras bloqueiam o resto).
 * Deixado aqui para o caso de os contadores dessincronizarem — por
 * exemplo, se documentos antigos foram criados antes destas regras.
 */
export async function recontarCurtidas(theoryId) {
  const total = await getCountFromServer(collection(db, 'theories', theoryId, 'likes'));
  await setDoc(
    doc(db, 'theories', theoryId),
    { likesCount: total.data().count },
    { merge: true }
  );
  return total.data().count;
}

export { CATEGORIAS_VALIDAS };
