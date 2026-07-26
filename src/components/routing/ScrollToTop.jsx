import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Rola para o topo a cada mudança de rota.
 *
 * O react-router preserva a posição de scroll entre navegações. Sem isto,
 * quem estava no fim da timeline em /story e clica em "Wallpapers" cai no
 * meio da nova página, sem entender por quê.
 *
 * Usa 'instant' de propósito: o `scroll-behavior: smooth` do CSS faria a
 * troca de página parecer um deslize longo e desorientador.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
