import { db } from '../services/firebase';
import { collection, doc, setDoc, getDocs } from 'firebase/firestore';

export const initializeSampleData = async () => {
  try {
    const wallpapersSnapshot = await getDocs(collection(db, 'wallpapers'));
    
    if (wallpapersSnapshot.empty) {
      const sampleWallpapers = [
        {
          id: '1',
          title: 'EVA-01 Berserk Mode',
          category: 'evas',
          url: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?w=800&auto=format&fit=crop',
          downloads: 0,
          likes: 0,
          resolution: '3840x2160',
          tags: ['eva01', 'berserk', 'purple'],
          uploaderId: 'system',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Rei Ayanami Contemplating',
          category: 'characters',
          url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&auto=format&fit=crop',
          downloads: 0,
          likes: 0,
          resolution: '2560x1440',
          tags: ['rei', 'ayanami', 'blue'],
          uploaderId: 'system',
          createdAt: new Date().toISOString()
        }
      ];

      for (const wallpaper of sampleWallpapers) {
        await setDoc(doc(db, 'wallpapers', wallpaper.id), wallpaper);
      }

      console.log('Dados de exemplo inicializados!');
    }
  } catch (error) {
    console.error('Erro ao inicializar dados:', error);
  }
};
