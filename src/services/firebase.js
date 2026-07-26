import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

/**
 * Inicialização do Firebase.
 *
 * Sobre a apiKey estar visível: em app web ela É pública por definição —
 * vai no bundle que o navegador baixa, não existe forma de esconder. Ela
 * identifica o projeto, não autoriza nada. Quem protege os dados são as
 * regras em `firestore.rules` e `storage.rules`. Ver .env.example para o
 * checklist completo de travamento (domínios autorizados + App Check).
 */

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Falha alto e cedo. O comportamento antigo era um try/catch que engolia
// o erro e deixava `auth` como undefined — o app quebrava depois, em
// algum ponto aleatório, com uma mensagem que não dizia nada.
const missing = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missing.length > 0) {
  throw new Error(
    `Configuração do Firebase incompleta: ${missing.join(', ')}.\n` +
      'Copie .env.example para .env e preencha os valores do seu projeto.'
  );
}

// getApps() evita reinicializar durante o hot reload do Vite, que de
// outra forma lança "Firebase App named '[DEFAULT]' already exists".
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Sessão sobrevive ao fechar a aba. É o padrão do SDK, mas declarar
// explicitamente documenta a intenção e protege de mudanças de default.
setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.error('[firebase] não foi possível configurar a persistência:', error);
});

// Cache local persistente: leituras repetidas (voltar para a Home,
// navegar entre abas) saem do IndexedDB em vez de gastar quota de
// leitura do Firestore. `multipleTabManager` mantém as abas em sincronia.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});

export const storage = getStorage(app);

export default app;
