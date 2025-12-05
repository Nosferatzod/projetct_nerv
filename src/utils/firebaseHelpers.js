import { doc, setDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';

// Verificar se o usuário já existe
export const checkUserExists = async (uid) => {
  try {
    const userDoc = await getDocs(
      query(collection(db, 'users'), where('uid', '==', uid))
    );
    return !userDoc.empty;
  } catch (error) {
    console.error('Erro ao verificar usuário:', error);
    return false;
  }
};

// Criar documento do usuário
export const createUserDocument = async (user, additionalData = {}) => {
  try {
    const userRef = doc(db, 'users', user.uid);
    
    await setDoc(userRef, {
      uid: user.uid,
      username: user.displayName || additionalData.username,
      email: user.email,
      bio: additionalData.bio || '',
      favoriteCharacter: additionalData.favoriteCharacter || 'Shinji',
      location: additionalData.location || '',
      profilePicture: user.photoURL || additionalData.profilePicture,
      joinDate: new Date().toISOString(),
      postsCount: 0,
      likesCount: 0,
      followers: 0,
      following: 0,
      isAdmin: false,
      ...additionalData
    });
    
    console.log('Documento do usuário criado com sucesso!');
    return true;
  } catch (error) {
    console.error('Erro ao criar documento do usuário:', error);
    return false;
  }
};

// Criar coleções iniciais se não existirem
export const initializeCollections = async () => {
  const collections = ['users', 'posts', 'comments', 'wallpapers', 'contactMessages'];
  
  try {
    // O Firestore cria coleções automaticamente quando você adiciona documentos
    console.log('Coleções verificadas.');
  } catch (error) {
    console.error('Erro ao inicializar coleções:', error);
  }
};