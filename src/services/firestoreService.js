import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  count
} from 'firebase/firestore';
import { db } from './firebase';

// Serviço de Usuários
export const userService = {
  // Buscar usuário por ID
  getUser: async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() };
      }
      return null;
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      throw error;
    }
  },

  // Atualizar perfil do usuário
  updateUser: async (userId, userData) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        ...userData,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
  },

  // Buscar todos os usuários (para comunidade)
  getAllUsers: async () => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, orderBy('username', 'asc'));
      const querySnapshot = await getDocs(q);
      
      const users = [];
      querySnapshot.forEach((doc) => {
        users.push({ id: doc.id, ...doc.data() });
      });
      
      return users;
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      throw error;
    }
  },

  // Buscar usuário pelo email
  getUserByEmail: async (email) => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      }
      return null;
    } catch (error) {
      console.error('Erro ao buscar usuário por email:', error);
      throw error;
    }
  }
};

// Serviço de Teorias
export const theoryService = {
  // Buscar todas as teorias
  getAllTheories: async (category = 'all', limit = null) => {
    try {
      const theoriesRef = collection(db, 'theories');
      let q;
      
      if (category === 'all') {
        q = limit 
          ? query(theoriesRef, orderBy('createdAt', 'desc'), limit(limit))
          : query(theoriesRef, orderBy('createdAt', 'desc'));
      } else {
        q = limit
          ? query(
              theoriesRef, 
              where('category', '==', category),
              orderBy('createdAt', 'desc'),
              limit(limit)
            )
          : query(
              theoriesRef, 
              where('category', '==', category),
              orderBy('createdAt', 'desc')
            );
      }
      
      const querySnapshot = await getDocs(q);
      const theories = [];
      
      querySnapshot.forEach((doc) => {
        theories.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date(),
          updatedAt: doc.data().updatedAt?.toDate ? doc.data().updatedAt.toDate() : new Date()
        });
      });
      
      return theories;
    } catch (error) {
      console.error('Erro ao buscar teorias:', error);
      throw error;
    }
  },

  getPopularTheories: async (limit = 5) => {
    try {
      const theoriesRef = collection(db, 'theories');
      const q = query(theoriesRef, orderBy('likesCount', 'desc'), limit(limit));
      const querySnapshot = await getDocs(q);
      
      const theories = [];
      querySnapshot.forEach((doc) => {
        theories.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date()
        });
      });
      
      return theories;
    } catch (error) {
      console.error('Erro ao buscar teorias populares:', error);
      throw error;
    }
  },

  getTheoryById: async (theoryId) => {
    try {
      const theoryDoc = await getDoc(doc(db, 'theories', theoryId));
      if (theoryDoc.exists()) {
        const theory = theoryDoc.data();
        return { 
          id: theoryDoc.id, 
          ...theory,
          createdAt: theory.createdAt?.toDate ? theory.createdAt.toDate() : new Date(),
          updatedAt: theory.updatedAt?.toDate ? theory.updatedAt.toDate() : new Date()
        };
      }
      return null;
    } catch (error) {
      console.error('Erro ao buscar teoria:', error);
      throw error;
    }
  },

  createTheory: async (theoryData) => {
    try {
      const docRef = await addDoc(collection(db, 'theories'), {
        ...theoryData,
        likes: [],
        commentsCount: 0,
        likesCount: 0,
        views: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      return { 
        id: docRef.id, 
        ...theoryData,
        likes: [],
        commentsCount: 0,
        likesCount: 0,
        views: 0
      };
    } catch (error) {
      console.error('Erro ao criar teoria:', error);
      throw error;
    }
  },

  updateTheory: async (theoryId, theoryData) => {
    try {
      await updateDoc(doc(db, 'theories', theoryId), {
        ...theoryData,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Erro ao atualizar teoria:', error);
      throw error;
    }
  },

  deleteTheory: async (theoryId) => {
    try {
      await deleteDoc(doc(db, 'theories', theoryId));
      return true;
    } catch (error) {
      console.error('Erro ao excluir teoria:', error);
      throw error;
    }
  },

  toggleLike: async (theoryId, userId) => {
    try {
      const theoryRef = doc(db, 'theories', theoryId);
      const theoryDoc = await getDoc(theoryRef);
      
      if (theoryDoc.exists()) {
        const theory = theoryDoc.data();
        const likes = theory.likes || [];
        
        if (likes.includes(userId)) {
          await updateDoc(theoryRef, {
            likes: arrayRemove(userId),
            likesCount: (theory.likesCount || 0) - 1
          });
          return { liked: false, likesCount: (theory.likesCount || 0) - 1 };
        } else {
          await updateDoc(theoryRef, {
            likes: arrayUnion(userId),
            likesCount: (theory.likesCount || 0) + 1
          });
          return { liked: true, likesCount: (theory.likesCount || 0) + 1 };
        }
      }
      return null;
    } catch (error) {
      console.error('Erro ao curtir teoria:', error);
      throw error;
    }
  },

  hasUserLiked: async (theoryId, userId) => {
    try {
      const theoryDoc = await getDoc(doc(db, 'theories', theoryId));
      if (theoryDoc.exists()) {
        const theory = theoryDoc.data();
        return (theory.likes || []).includes(userId);
      }
      return false;
    } catch (error) {
      console.error('Erro ao verificar like:', error);
      throw error;
    }
  },

  incrementViews: async (theoryId) => {
    try {
      const theoryRef = doc(db, 'theories', theoryId);
      const theoryDoc = await getDoc(theoryRef);
      
      if (theoryDoc.exists()) {
        const theory = theoryDoc.data();
        await updateDoc(theoryRef, {
          views: (theory.views || 0) + 1
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao incrementar visualizações:', error);
      throw error;
    }
  },

  addComment: async (theoryId, commentData) => {
    try {
      const commentsRef = collection(db, 'theories', theoryId, 'comments');
      const commentRef = await addDoc(commentsRef, {
        ...commentData,
        createdAt: serverTimestamp()
      });
      
      // Atualizar contador de comentários
      const theoryRef = doc(db, 'theories', theoryId);
      const theoryDoc = await getDoc(theoryRef);
      
      if (theoryDoc.exists()) {
        const theory = theoryDoc.data();
        await updateDoc(theoryRef, {
          commentsCount: (theory.commentsCount || 0) + 1
        });
      }
      
      return { 
        id: commentRef.id, 
        ...commentData,
        createdAt: new Date()
      };
    } catch (error) {
      console.error('Erro ao adicionar comentário:', error);
      throw error;
    }
  },

  getComments: async (theoryId, limit = null) => {
    try {
      const commentsRef = collection(db, 'theories', theoryId, 'comments');
      let q = query(commentsRef, orderBy('createdAt', 'desc'));
      
      if (limit) {
        q = query(commentsRef, orderBy('createdAt', 'desc'), limit(limit));
      }
      
      const querySnapshot = await getDocs(q);
      const comments = [];
      
      querySnapshot.forEach((doc) => {
        comments.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date()
        });
      });
      
      return comments;
    } catch (error) {
      console.error('Erro ao buscar comentários:', error);
      throw error;
    }
  },

  getUserTheories: async (userId) => {
    try {
      const theoriesRef = collection(db, 'theories');
      const q = query(theoriesRef, where('authorId', '==', userId), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const theories = [];
      querySnapshot.forEach((doc) => {
        theories.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date()
        });
      });
      
      return theories;
    } catch (error) {
      console.error('Erro ao buscar teorias do usuário:', error);
      throw error;
    }
  }
};

export const statsService = {
  // Buscar contagem total de usuários
  getTotalUsers: async () => {
    try {
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      return snapshot.size;
    } catch (error) {
      console.error('Erro ao contar usuários:', error);
      throw error;
    }
  },

  getTotalTheories: async () => {
    try {
      const theoriesRef = collection(db, 'theories');
      const snapshot = await getDocs(theoriesRef);
      return snapshot.size;
    } catch (error) {
      console.error('Erro ao contar teorias:', error);
      throw error;
    }
  },

  getTotalLikes: async () => {
    try {
      const theoriesRef = collection(db, 'theories');
      const snapshot = await getDocs(theoriesRef);
      
      let totalLikes = 0;
      snapshot.forEach((doc) => {
        const theory = doc.data();
        totalLikes += theory.likesCount || 0;
      });
      
      return totalLikes;
    } catch (error) {
      console.error('Erro ao contar curtidas:', error);
      throw error;
    }
  },

  getTotalComments: async () => {
    try {
      const theoriesRef = collection(db, 'theories');
      const snapshot = await getDocs(theoriesRef);
      
      let totalComments = 0;
      snapshot.forEach((doc) => {
        const theory = doc.data();
        totalComments += theory.commentsCount || 0;
      });
      
      return totalComments;
    } catch (error) {
      console.error('Erro ao contar comentários:', error);
      throw error;
    }
  },

  getTotalViews: async () => {
    try {
      const theoriesRef = collection(db, 'theories');
      const snapshot = await getDocs(theoriesRef);
      
      let totalViews = 0;
      snapshot.forEach((doc) => {
        const theory = doc.data();
        totalViews += theory.views || 0;
      });
      
      return totalViews;
    } catch (error) {
      console.error('Erro ao contar visualizações:', error);
      throw error;
    }
  },

  getAllStats: async () => {
    try {
      const [users, theories, likes, comments, views] = await Promise.all([
        statsService.getTotalUsers(),
        statsService.getTotalTheories(),
        statsService.getTotalLikes(),
        statsService.getTotalComments(),
        statsService.getTotalViews()
      ]);
      
      return { 
        users, 
        theories, 
        likes, 
        comments, 
        views,
        engagement: theories > 0 ? ((likes + comments) / theories).toFixed(1) : 0
      };
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      throw error;
    }
  },

  getRecentActivity: async (days = 7) => {
    try {
      const theoriesRef = collection(db, 'theories');
      const snapshot = await getDocs(theoriesRef);
      
      const now = new Date();
      const pastDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
      
      let recentTheories = 0;
      let recentLikes = 0;
      let recentComments = 0;
      
      snapshot.forEach((doc) => {
        const theory = doc.data();
        const theoryDate = theory.createdAt?.toDate ? theory.createdAt.toDate() : new Date();
        
        if (theoryDate >= pastDate) {
          recentTheories++;
          recentLikes += theory.likesCount || 0;
          recentComments += theory.commentsCount || 0;
        }
      });
      
      return {
        recentTheories,
        recentLikes,
        recentComments,
        period: `${days} dias`
      };
    } catch (error) {
      console.error('Erro ao buscar atividade recente:', error);
      throw error;
    }
  }
};

export const postService = {
  getAllPosts: async (limit = null) => {
    try {
      const postsRef = collection(db, 'posts');
      let q = query(postsRef, orderBy('createdAt', 'desc'));
      
      if (limit) {
        q = query(postsRef, orderBy('createdAt', 'desc'), limit(limit));
      }
      
      const querySnapshot = await getDocs(q);
      const posts = [];
      
      querySnapshot.forEach((doc) => {
        posts.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date()
        });
      });
      
      return posts;
    } catch (error) {
      console.error('Erro ao buscar posts:', error);
      throw error;
    }
  },

  createPost: async (postData) => {
    try {
      const docRef = await addDoc(collection(db, 'posts'), {
        ...postData,
        likes: [],
        comments: [],
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp()
      });
      
      return { 
        id: docRef.id, 
        ...postData,
        likes: [],
        likesCount: 0,
        commentsCount: 0,
        createdAt: new Date()
      };
    } catch (error) {
      console.error('Erro ao criar post:', error);
      throw error;
    }
  },

  likePost: async (postId, userId) => {
    try {
      const postRef = doc(db, 'posts', postId);
      const postDoc = await getDoc(postRef);
      
      if (postDoc.exists()) {
        const post = postDoc.data();
        await updateDoc(postRef, {
          likes: arrayUnion(userId),
          likesCount: (post.likesCount || 0) + 1
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao curtir post:', error);
      throw error;
    }
  }
};

export const wallpaperService = {
  getWallpapers: async (category = 'all', limit = null) => {
    try {
      const wallpapersRef = collection(db, 'wallpapers');
      let q;
      
      if (category === 'all') {
        q = limit
          ? query(wallpapersRef, orderBy('createdAt', 'desc'), limit(limit))
          : query(wallpapersRef, orderBy('createdAt', 'desc'));
      } else {
        q = limit
          ? query(
              wallpapersRef, 
              where('category', '==', category),
              orderBy('createdAt', 'desc'),
              limit(limit)
            )
          : query(
              wallpapersRef, 
              where('category', '==', category),
              orderBy('createdAt', 'desc')
            );
      }
      
      const querySnapshot = await getDocs(q);
      const wallpapers = [];
      
      querySnapshot.forEach((doc) => {
        wallpapers.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date()
        });
      });
      
      return wallpapers;
    } catch (error) {
      console.error('Erro ao buscar wallpapers:', error);
      throw error;
    }
  },

  getWallpaperById: async (wallpaperId) => {
    try {
      const wallpaperDoc = await getDoc(doc(db, 'wallpapers', wallpaperId));
      if (wallpaperDoc.exists()) {
        return { 
          id: wallpaperDoc.id, 
          ...wallpaperDoc.data(),
          createdAt: wallpaperDoc.data().createdAt?.toDate ? wallpaperDoc.data().createdAt.toDate() : new Date()
        };
      }
      return null;
    } catch (error) {
      console.error('Erro ao buscar wallpaper:', error);
      throw error;
    }
  },

  addDownload: async (wallpaperId) => {
    try {
      const wallpaperRef = doc(db, 'wallpapers', wallpaperId);
      const wallpaperDoc = await getDoc(wallpaperRef);
      
      if (wallpaperDoc.exists()) {
        const wallpaper = wallpaperDoc.data();
        await updateDoc(wallpaperRef, {
          downloads: (wallpaper.downloads || 0) + 1,
          lastDownloaded: serverTimestamp()
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao registrar download:', error);
      throw error;
    }
  },

  addWallpaper: async (wallpaperData) => {
    try {
      const docRef = await addDoc(collection(db, 'wallpapers'), {
        ...wallpaperData,
        downloads: 0,
        likes: 0,
        createdAt: serverTimestamp()
      });
      
      return { 
        id: docRef.id, 
        ...wallpaperData,
        downloads: 0,
        likes: 0,
        createdAt: new Date()
      };
    } catch (error) {
      console.error('Erro ao adicionar wallpaper:', error);
      throw error;
    }
  }
};

export const notificationService = {
  createNotification: async (notificationData) => {
    try {
      const docRef = await addDoc(collection(db, 'notifications'), {
        ...notificationData,
        read: false,
        createdAt: serverTimestamp()
      });
      return { id: docRef.id, ...notificationData };
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      throw error;
    }
  },

  getUserNotifications: async (userId) => {
    try {
      const notificationsRef = collection(db, 'notifications');
      const q = query(
        notificationsRef, 
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      const notifications = [];
      querySnapshot.forEach((doc) => {
        notifications.push({ 
          id: doc.id, 
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date()
        });
      });
      
      return notifications;
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      throw error;
    }
  },

  markAsRead: async (notificationId) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        read: true,
        readAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);
      throw error;
    }
  }
};

export const characterService = {
  getAllCharacters: async () => {
    try {
      const charactersRef = collection(db, 'characters');
      const q = query(charactersRef, orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      
      const characters = [];
      querySnapshot.forEach((doc) => {
        characters.push({ id: doc.id, ...doc.data() });
      });
      
      return characters;
    } catch (error) {
      console.error('Erro ao buscar personagens:', error);
      throw error;
    }
  },

  getCharacterById: async (characterId) => {
    try {
      const characterDoc = await getDoc(doc(db, 'characters', characterId));
      if (characterDoc.exists()) {
        return { id: characterDoc.id, ...characterDoc.data() };
      }
      return null;
    } catch (error) {
      console.error('Erro ao buscar personagem:', error);
      throw error;
    }
  },

  addCharacter: async (characterData) => {
    try {
      const docRef = await addDoc(collection(db, 'characters'), characterData);
      return { id: docRef.id, ...characterData };
    } catch (error) {
      console.error('Erro ao adicionar personagem:', error);
      throw error;
    }
  }
};

export const categoryService = {
  // Buscar todas as categorias
  getAllCategories: async () => {
    try {
      const categoriesRef = collection(db, 'categories');
      const querySnapshot = await getDocs(categoriesRef);
      
      const categories = [];
      querySnapshot.forEach((doc) => {
        categories.push({ id: doc.id, ...doc.data() });
      });
      
      return categories;
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      throw error;
    }
  },

  getCategoryStats: async () => {
    try {
      const categories = await categoryService.getAllCategories();
      const theories = await theoryService.getAllTheories();
      
      const stats = {};
      categories.forEach(category => {
        stats[category.id] = {
          name: category.name,
          count: theories.filter(t => t.category === category.id).length,
          color: category.color || '#ff1744'
        };
      });
      
      return stats;
    } catch (error) {
      console.error('Erro ao buscar estatísticas de categoria:', error);
      throw error;
    }
  }
};

const getCommentsCount = async (theoryId) => {
  const comments = await theoryService.getComments(theoryId);
  return comments.length;
};

export default {
  userService,
  theoryService,
  statsService,
  postService,
  wallpaperService,
  notificationService,
  characterService,
  categoryService
};