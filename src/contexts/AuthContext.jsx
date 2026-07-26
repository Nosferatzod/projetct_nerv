import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

/**
 * Estado de autenticação da aplicação.
 *
 * MUDANÇA IMPORTANTE em relação à versão anterior: o localStorage deixou
 * de ser a fonte de verdade da sessão. Antes, `ProtectedRoute` lia
 * `localStorage.getItem('user')` para decidir se liberava o acesso — ou
 * seja, qualquer visitante podia digitar
 *
 *     localStorage.setItem('user', '{"uid":"qualquer"}')
 *
 * no console e entrar. Agora a verdade é o `onAuthStateChanged` do
 * Firebase, que valida o token de sessão contra o servidor. O
 * localStorage não guarda mais nada de autenticação.
 */

const AuthContext = createContext(null);

/*
 * O aviso do react-refresh sobre "exportar não-componentes" é conhecido e
 * aceito aqui: manter o hook `useAuth` ao lado do provider é o padrão da
 * comunidade e mantém o módulo coeso. O custo é apenas granularidade de
 * hot reload em desenvolvimento — editar este arquivo recarrega a árvore
 * inteira em vez de só o componente. Não afeta produção.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth precisa ser usado dentro de <AuthProvider>.');
  }
  return ctx;
}

/** Traduz códigos de erro do Firebase para mensagens legíveis. */
function traduzErro(code) {
  const mapa = {
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/invalid-email': 'E-mail inválido.',
    'auth/user-disabled': 'Esta conta foi desativada.',
    'auth/user-not-found': 'E-mail ou senha incorretos.',
    'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
    'auth/weak-password': 'A senha precisa ter pelo menos 8 caracteres.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos.',
    'auth/network-request-failed': 'Falha de conexão. Verifique sua internet.',
    'auth/operation-not-allowed': 'Método de login desabilitado no projeto.',
  };
  return mapa[code] ?? 'Não foi possível concluir a operação. Tente novamente.';
}

/** Erro com mensagem já pronta para exibir ao usuário. */
class AuthError extends Error {
  constructor(code) {
    super(traduzErro(code));
    this.name = 'AuthError';
    this.code = code;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        // Carrega o documento de perfil junto com a sessão para as telas
        // não precisarem fazer essa busca cada uma por conta própria.
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
          setProfile(snap.exists() ? { id: snap.id, ...snap.data() } : null);
        } catch (error) {
          console.error('[auth] falha ao carregar o perfil:', error);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      return cred.user;
    } catch (error) {
      throw new AuthError(error.code);
    }
  }, []);

  const register = useCallback(async ({ email, password, username, favoriteCharacter }) => {
    let cred;
    try {
      cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new AuthError(error.code);
    }

    const nome = username.trim();
    await updateProfile(cred.user, { displayName: nome });

    // O documento de perfil NÃO inclui `isAdmin`. Antes ele era gravado
    // pelo cliente como `false`, o que significava que o cliente tinha
    // permissão de escrever nesse campo — e portanto podia gravar `true`.
    // Papel de admin agora vive em `roles/{uid}`, coleção que as regras
    // do Firestore tornam somente-leitura para o cliente.
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      username: nome,
      usernameLower: nome.toLowerCase(), // permite busca case-insensitive
      email: cred.user.email,
      favoriteCharacter,
      bio: '',
      location: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return cred.user;
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
  }, []);

  const resetPassword = useCallback(async (email) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      throw new AuthError(error.code);
    }
  }, []);

  /** Aplica no estado local o perfil recém-salvo, sem reler do servidor. */
  const patchProfile = useCallback((campos) => {
    setProfile((atual) => (atual ? { ...atual, ...campos } : atual));
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      resetPassword,
      patchProfile,
    }),
    [user, profile, loading, login, register, logout, resetPassword, patchProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
