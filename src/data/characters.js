/**
 * Fichas dos personagens exibidas no slider da Home.
 *
 * Separado do componente por dois motivos: o JSX fica legível (antes eram
 * 110 linhas de dados no meio da lógica de render) e dá para trocar esta
 * lista por uma consulta ao Firestore depois, sem tocar na interface.
 *
 * As imagens vêm do Pinterest. Isso é frágil — hotlink de terceiro pode
 * quebrar a qualquer momento e você não controla o cache nem o tamanho do
 * arquivo. O ideal é baixar, converter para WebP e servir de /public.
 * O <SmartImage> já trata a falha com um fallback local, então nada quebra
 * enquanto isso não acontece.
 */

export const PERSONAGENS = [
  {
    id: 'shinji',
    numero: '01',
    nome: 'Shinji Ikari',
    cargo: 'Piloto do EVA-01',
    resumo: 'O Terceiro Filho — sincronização instável, potencial máximo',
    cor: '#ff3b1f',
    imagem: 'https://i.pinimg.com/1200x/63/ee/fe/63eefe1c290280bb3b4c102f745fe32a.jpg',
    fichas: [
      ['Unidade', 'EVA-01 Test Type'],
      ['Idade', '14 anos'],
      ['Sincronização', '0–400% (variável)'],
      ['Arma primária', 'Progressive Knife'],
      ['Seiyuu', 'Megumi Ogata'],
    ],
    marcadores: [
      { texto: 'Primeiro sincronizado', cor: '#ff3b1f' },
      { texto: 'Combatente relutante', cor: '#9575cd' },
      { texto: 'A.T. Field instável', cor: '#4da6ff' },
    ],
    citacao: 'Não correrei mais. Não fugirei!',
  },
  {
    id: 'rei',
    numero: '02',
    nome: 'Rei Ayanami',
    cargo: 'Piloto do EVA-00',
    resumo: 'A Primeira Filha — sincronização estável, origem classificada',
    cor: '#4da6ff',
    imagem: 'https://i.pinimg.com/736x/8d/b3/10/8db310ef242652744461295bcb888704.jpg',
    fichas: [
      ['Unidade', 'EVA-00 Prototype'],
      ['Idade', '14 anos (aparente)'],
      ['Sincronização', 'Estável 45–50%'],
      ['Arma primária', 'Pallet Rifle'],
      ['Seiyuu', 'Megumi Hayashibara'],
    ],
    marcadores: [
      { texto: 'Registro incompleto', cor: '#4da6ff' },
      { texto: 'Afeto suprimido', cor: '#9575cd' },
      { texto: 'Vínculo com Lilith', cor: '#c77dff' },
    ],
    citacao: 'Eu sou eu. Este objeto é o meu corpo.',
  },
  {
    id: 'asuka',
    numero: '03',
    nome: 'Asuka Langley',
    cargo: 'Piloto do EVA-02',
    resumo: 'A Segunda Filha — recorde de sincronização, temperamento volátil',
    cor: '#ff6b4a',
    imagem: 'https://i.pinimg.com/736x/ca/a1/cb/caa1cb77737735715b0592a7152df16d.jpg',
    fichas: [
      ['Unidade', 'EVA-02 Production Model'],
      ['Idade', '14 anos'],
      ['Sincronização', '30–89% (recorde)'],
      ['Arma primária', 'Sonic Glaive'],
      ['Seiyuu', 'Yuko Miyamura'],
    ],
    marcadores: [
      { texto: 'Sincronização recorde', cor: '#ff3b1f' },
      { texto: 'Bacharel aos 14', cor: '#ffa51f' },
      { texto: 'Combate ágil', cor: '#9ef01a' },
    ],
    citacao: 'Antes de falar comigo, morra!',
  },
  {
    id: 'misato',
    numero: '04',
    nome: 'Misato Katsuragi',
    cargo: 'Chefe de Operações Táticas',
    resumo: 'Sobrevivente do Segundo Impacto — comando direto de campo',
    cor: '#c77dff',
    imagem: 'https://i.pinimg.com/736x/13/12/27/1312273c0f643811ad6cbe3669fa2700.jpg',
    fichas: [
      ['Posto', 'Major'],
      ['Idade', '29 anos'],
      ['Seção', 'Operações'],
      ['Especialidade', 'Estratégia militar'],
      ['Seiyuu', 'Kotono Mitsuishi'],
    ],
    marcadores: [
      { texto: 'Sobrevivente', cor: '#c77dff' },
      { texto: 'Estrategista', cor: '#4da6ff' },
      { texto: 'Tutora dos pilotos', cor: '#ffa51f' },
    ],
    citacao: 'Esta é a nossa luta pela sobrevivência.',
  },
  {
    id: 'kaworu',
    numero: '05',
    nome: 'Kaworu Nagisa',
    cargo: 'Quinto Filho',
    resumo: 'Décimo sétimo Anjo — designado Tabris',
    cor: '#9575cd',
    imagem: 'https://i.pinimg.com/1200x/8a/98/95/8a9895e2a8e76a9de64b253555c337bc.jpg',
    fichas: [
      ['Unidade', 'EVA-02 (temporário)'],
      ['Idade', '15 anos (aparente)'],
      ['Sincronização', 'Irrestrita'],
      ['Classificação', 'Anjo — Tabris'],
      ['Seiyuu', 'Akira Ishida'],
    ],
    marcadores: [
      { texto: '17º Anjo', cor: '#9575cd' },
      { texto: 'Último Anjo', cor: '#c77dff' },
      { texto: 'Controle de A.T. Field', cor: '#4da6ff' },
    ],
    citacao: 'Eu te amo.',
  },
];
