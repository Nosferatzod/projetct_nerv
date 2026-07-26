/**
 * Mapa nome → componente dos ícones usados em `story.js`.
 *
 * Por que um mapa explícito em vez de `import * as Fa from 'react-icons/fa'`:
 * o namespace import cria uma referência ao pacote inteiro. Como o acesso
 * é dinâmico (`Fa[nome]`), o bundler não consegue provar quais ícones são
 * realmente usados e é obrigado a incluir todos os ~1600 — algo em torno
 * de 800 KB. Com imports nomeados, o tree-shaking mantém só estes 28.
 *
 * Ao adicionar um ícone novo em story.js, adicione-o aqui também. O
 * componente <Icone> devolve null para nomes ausentes, então o esquecimento
 * some um ícone, mas não derruba a página.
 */

import {
  FaBalanceScale,
  FaBed,
  FaBookDead,
  FaBrain,
  FaChurch,
  FaCloud,
  FaCog,
  FaCross,
  FaCrown,
  FaDna,
  FaExclamationTriangle,
  FaEye,
  FaFire,
  FaGhost,
  FaHandRock,
  FaHandsHelping,
  FaHeartBroken,
  FaHeartbeat,
  FaHome,
  FaMusic,
  FaPray,
  FaQuestion,
  FaRobot,
  FaSkull,
  FaTint,
  FaUserFriends,
  FaUserSecret,
  FaWalking,
} from 'react-icons/fa';

export const ICONES = {
  FaBalanceScale,
  FaBed,
  FaBookDead,
  FaBrain,
  FaChurch,
  FaCloud,
  FaCog,
  FaCross,
  FaCrown,
  FaDna,
  FaExclamationTriangle,
  FaEye,
  FaFire,
  FaGhost,
  FaHandRock,
  FaHandsHelping,
  FaHeartBroken,
  FaHeartbeat,
  FaHome,
  FaMusic,
  FaPray,
  FaQuestion,
  FaRobot,
  FaSkull,
  FaTint,
  FaUserFriends,
  FaUserSecret,
  FaWalking,
};
