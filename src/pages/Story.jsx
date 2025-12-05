import React, { useState } from 'react';
import { 
  FaCalendarAlt, 
  FaFilm, 
  FaLightbulb, 
  FaChevronLeft, 
  FaChevronRight, 
  FaPlay,
  FaQuoteLeft,
  FaStar,
  FaExclamationTriangle,
  FaHeartbeat,
  FaBrain,
  FaGhost,
  FaCross,
  FaBalanceScale,
  FaSkull,
  FaFire,
  FaTint,
  FaCloud,
  FaEye,
  FaHandRock,
  FaMagic,
  FaRobot,
  FaUserSecret,
  FaDna,
  FaPray,
  FaMusic,
  FaSadTear,
  FaLaugh,
  FaCog,
  FaBookDead,
  FaHandsHelping,
  FaUserFriends,
  FaQuestion,
  FaChurch,
  FaCrown,
  FaHome,
  FaWalking,
  FaBed,
  FaHeartBroken
} from 'react-icons/fa';
import '../styles/story.css';

const Story = () => {
  const [activeTab, setActiveTab] = useState('timeline');
  const [activeEvent, setActiveEvent] = useState(0);
  const [selectedEpisode, setSelectedEpisode] = useState(1);

  // Eventos da Timeline (4 bilhões de anos atrás até 2016)
  const timelineEvents = [
    // ============ ERA PRIMORDIAL ============
    {
      id: 1,
      year: '4 bilhões A.C.',
      title: 'Primeiro Impacto (Impacto Negro)',
      description: 'Um objeto gigante (Lilith) chega à Terra, criando a Lua e iniciando a vida na Terra.',
      type: 'primordial',
      episode: 'Origem',
      characters: ['Lilith', 'Adão'],
      icon: <FaSkull />,
      color: '#9c27b0'
    },
    {
      id: 2,
      year: '200 milhões A.C.',
      title: 'Semente da Vida - Adão',
      description: 'A "Semente da Vida" Adão chega à Antártida, criando os Anjos e os Frutos da Vida.',
      type: 'primordial',
      episode: 'Origem',
      characters: ['Adão', 'Anjos'],
      icon: <FaDna />,
      color: '#00bcd4'
    },

    // ============ ERA MODERNA ============
    {
      id: 3,
      year: '1947',
      title: 'Descoberta do Dead Sea Scrolls',
      description: 'Manuscritos são descobertos no Mar Morto, contendo profecias sobre os Anjos e o Projeto de Complementação Humana.',
      type: 'modern',
      episode: 'Preparação',
      characters: ['SEELE', 'Gehirn'],
      icon: <FaBookDead />,
      color: '#795548'
    },
    {
      id: 4,
      year: '2000',
      title: 'Second Impact',
      description: 'Experimento de contato com Adão na Antártida causa catástrofe global, matando 2 bilhões de pessoas e alterando o eixo terrestre.',
      type: 'catastrophe',
      episode: 'Catástrofe',
      characters: ['Gendo Ikari', 'Yui Ikari', 'Kozo Fuyutsuki'],
      icon: <FaFire />,
      color: '#ff1744'
    },
    {
      id: 5,
      year: '2001',
      title: 'Formação da NERV',
      description: 'Organização paramilitar criada para combater futuras ameaças dos Anjos e implementar o Projeto de Complementação Humana.',
      type: 'organization',
      episode: 'Fundação',
      characters: ['Gendo Ikari', 'SEELE'],
      icon: <FaUserSecret />,
      color: '#3f51b5'
    },
    {
      id: 6,
      year: '2003',
      title: 'Morte de Yui Ikari',
      description: 'Yui Ikari se funde com a Unidade-01 durante um experimento, desaparecendo fisicamente.',
      type: 'tragedy',
      episode: 'Perda',
      characters: ['Yui Ikari', 'Gendo Ikari', 'Shinji Ikari'],
      icon: <FaHeartBroken />,
      color: '#e91e63'
    },
    {
      id: 7,
      year: '2005',
      title: 'Nascimento de Rei Ayanami',
      description: 'Primeiro clone de Rei Ayanami é criado usando DNA de Yui Ikari e a alma de Lilith.',
      type: 'experiment',
      episode: 'Clone',
      characters: ['Rei Ayanami I', 'Gendo Ikari'],
      icon: <FaGhost />,
      color: '#00bcd4'
    },
    {
      id: 8,
      year: '2010',
      title: 'Asuka Langley Soryu',
      description: 'Asuka se torna a Segunda Filha e piloto da Unidade-02 após demonstrar alta sincronização.',
      type: 'pilot',
      episode: 'Piloto 02',
      characters: ['Asuka Langley', 'Kyoko Zeppelin Soryu'],
      icon: <FaFire />,
      color: '#ff4081'
    },
    {
      id: 9,
      year: '2014',
      title: 'Kaworu Nagisa',
      description: '17º Anjo Tabris é criado como Quinto Filho e enviado pela SEELE para monitorar a NERV.',
      type: 'angel',
      episode: 'Tabris',
      characters: ['Kaworu Nagisa', 'SEELE'],
      icon: <FaMusic />,
      color: '#9c27b0'
    },
    {
      id: 10,
      year: '2015',
      title: 'Invasão dos Anjos',
      description: 'Sachiel, o 3º Anjo, ataca Tokyo-3, iniciando a batalha contra a NERV.',
      type: 'battle',
      episode: 'Ep 01',
      characters: ['Shinji Ikari', 'Sachiel'],
      icon: <FaExclamationTriangle />,
      color: '#ff9800'
    },
    {
      id: 11,
      year: '2015',
      title: 'Instrumentality Project',
      description: 'Início oficial do Projeto de Complementação Humana, planejando fundir todas as almas humanas em uma única entidade.',
      type: 'project',
      episode: 'Fase Final',
      characters: ['SEELE', 'Gendo Ikari'],
      icon: <FaPray />,
      color: '#673ab7'
    },
    {
      id: 12,
      year: '2016',
      title: 'Third Impact',
      description: 'Fusão de todas as consciências humanas em uma única entidade, iniciada por Shinji.',
      type: 'impact',
      episode: 'Ep 25-26',
      characters: ['Shinji Ikari', 'Rei Ayanami', 'Toda Humanidade'],
      icon: <FaHandsHelping />,
      color: '#4caf50'
    },
  ];

  // Todos os episódios de Evangelion (1-26)
  const episodes = [
    {
      id: 1,
      number: '01',
      title: 'Angel Attack',
      japaneseTitle: '使徒、襲来',
      synopsis: 'Shinji Ikari é convocado para Tokyo-3 por seu pai, Gendo Ikari, para pilotar a Unidade Evangelion 01 contra o 3º Anjo, Sachiel.',
      detailedAnalysis: 'O episódio estabelece os temas centrais da série: alienação parental, responsabilidade forçada e a natureza traumática do pilotar um EVA. Shinji representa o adolescente comum jogado em circunstâncias extraordinárias.',
      keyMoments: [
        'Shinji recebe a carta de seu pai',
        'Primeira vista de Tokyo-3 sendo atacada',
        'Encontro tenso entre Shinji e Gendo',
        'Shinji se recusa a pilotar inicialmente',
        'Primeira sincronização com a Unidade-01',
        'Batalha brutal contra Sachiel',
        'Shinji desmaiando após a vitória'
      ],
      psychologicalThemes: 'Alienação parental, medo do desconhecido, responsabilidade forçada',
      characterDevelopment: 'Shinji começa como um adolescente inseguro, forçado a se tornar um soldado',
      icon: <FaExclamationTriangle />,
      color: '#ff1744'
    },
    {
      id: 2,
      number: '02',
      title: 'The Beast',
      japaneseTitle: '見知らぬ、天井',
      synopsis: 'Shinji se muda para o apartamento de Misato e lida com as consequências de sua primeira batalha, enquanto a Unidade-00 se torna instável.',
      detailedAnalysis: 'Explora a vida cotidiana de Shinji após o trauma, mostrando seu isolamento e dificuldade de adaptação. Introduz o conceito de "casa" como algo estranho e desconfortável.',
      keyMoments: [
        'Shinji se muda com Misato',
        'A instabilidade da Unidade-00',
        'Primeiro encontro com Rei Ayanami',
        'Rei se machuca durante teste',
        'Shinji testemunha o ódio de Gendo por Rei',
        'Primeira refeição com Misato'
      ],
      psychologicalThemes: 'Trauma pós-batalha, busca por normalidade, relações familiares disfuncionais',
      characterDevelopment: 'Shinji tenta encontrar um lugar para si mesmo em um mundo que não o quer',
      icon: <FaHome />,
      color: '#00bcd4'
    },
    {
      id: 3,
      number: '03',
      title: 'A Transfer',
      japaneseTitle: '鳴らない、電話',
      synopsis: 'Shinji tem seu primeiro dia na nova escola enquanto o 4º Anjo, Shamshel, ataca Tokyo-3.',
      detailedAnalysis: 'Contraste entre a vida escolar normal e a realidade de ser um piloto de EVA. Shinji começa a fazer conexões humanas, mas permanece isolado por seu segredo.',
      keyMoments: [
        'Primeiro dia de escola de Shinji',
        'Conhece Toji e Kensuke',
        'Ataque do Anjo Shamshel',
        'Estratégia de batalha de Misato',
        'Shinji usa a Progressive Knife',
        'Toji descobre que Shinji pilota o EVA'
      ],
      psychologicalThemes: 'Dualidade de identidade, amizade forçada, separação entre vida normal e dever',
      characterDevelopment: 'Shinji começa a formar laços, mas mantém distância por medo',
      icon: <FaWalking />,
      color: '#4caf50'
    },
    {
      id: 4,
      number: '04',
      title: 'Hedgehog\'s Dilemma',
      japaneseTitle: '雨、逃げ出した後',
      synopsis: 'Shinji foge após uma discussão com Misato, refletindo sobre seu lugar no mundo.',
      detailedAnalysis: 'Metáfora do Dilema do Ouriço: pessoas precisam de proximidade, mas se machucam quando se aproximam demais. Shinji confronta sua solidão existencial.',
      keyMoments: [
        'Discussão entre Shinji e Misato',
        'Shinji foge da NERV',
        'Encontro com Kaji no trem',
        'Filosofia do Dilema do Ouriço',
        'Shinji decide voltar',
        'Misato pede desculpas'
      ],
      psychologicalThemes: 'Solidão existencial, necessidade de conexão, medo da intimidade',
      characterDevelopment: 'Shinji enfrenta sua tendência de fuga e toma uma decisão ativa',
      icon: <FaBed />,
      color: '#ff9800'
    },
    {
      id: 5,
      number: '05',
      title: 'Rei I',
      japaneseTitle: 'レイ、心のむこうに',
      synopsis: 'Shinji tenta se conectar com Rei enquanto o 5º Anjo, Ramiel, ataca com ataques de longo alcance.',
      detailedAnalysis: 'Primeira exploração profunda do personagem de Rei. Shinji descobre que ela é tão isolada quanto ele, mas de maneira diferente.',
      keyMoments: [
        'Shinji tenta falar com Rei',
        'Ataque do Anjo Ramiel',
        'Plano de usar um rifle de positrons',
        'Shinji se voluntaria para o plano perigoso',
        'Rei protege Shinji com seu EVA',
        'Primeira conexão genuína entre eles'
      ],
      psychologicalThemes: 'Empatia, sacrifício, compreensão mútua',
      characterDevelopment: 'Shinji aprende a se importar com alguém além de si mesmo',
      icon: <FaGhost />,
      color: '#00bcd4'
    },
    {
      id: 6,
      number: '06',
      title: 'Showdown in Tokyo-3',
      japaneseTitle: '決戦、第3新東京市',
      synopsis: '6º Anjo, Gaghiel, ataca um comboio no oceano, forçando uma batalha naval.',
      detailedAnalysis: 'Introdução de Asuka e a dinâmica competitiva que ela traz. Mostra diferentes estilos de combate e personalidades dos pilotos.',
      keyMoments: [
        'Chegada de Asuka e Unidade-02',
        'Ataque ao comboio marítimo',
        'Asuka mostra suas habilidades',
        'Cooperação forçada entre Shinji e Asuka',
        'Estratégia subaquática',
        'Primeiras tensões entre os pilotos'
      ],
      psychologicalThemes: 'Competição, orgulho, trabalho em equipe forçado',
      characterDevelopment: 'Asuka introduz uma nova dinâmica de rivalidade',
      icon: <FaTint />,
      color: '#ff4081'
    },
    {
      id: 7,
      number: '07',
      title: 'A Human Work',
      japaneseTitle: '人の造りしもの',
      synopsis: 'Magmadiver, o 7º Anjo, ataca de dentro de um vulcão, testando as capacidades dos EVAs em ambientes extremos.',
      detailedAnalysis: 'Explora a relação entre humanos e suas criações (EVAs). Questiona até que ponto os EVAs são máquinas e até que ponto são seres vivos.',
      keyMoments: [
        'Asuka se muda para o apartamento',
        'Conflitos domésticos',
        'Ataque no vulcão',
        'Limitações dos EVAs no calor extremo',
        'Estratégia criativa de Misato',
        'Primeiros sinais de ciúmes de Asuka'
      ],
      psychologicalThemes: 'Natureza vs tecnologia, convivência forçada, ciúmes',
      characterDevelopment: 'Asuka começa a mostrar vulnerabilidade sob sua fachada confiante',
      icon: <FaFire />,
      color: '#ff5722'
    },
    {
      id: 8,
      number: '08',
      title: 'Asuka Strikes!',
      japaneseTitle: 'アスカ、来日',
      synopsis: 'Asuka chega oficialmente ao Japão e enfrenta o 8º Anjo, Sandalphon, em uma batalha subaquática.',
      detailedAnalysis: 'Foco no personagem de Asuka e seu complexo de inferioridade mascarado por arrogância. Explora seu trauma de infância relacionado à mãe.',
      keyMoments: [
        'Chegada formal de Asuka',
        'Apresentação na escola',
        'Ataque do Anjo Sandalphon',
        'Batalha nas profundezas do oceano',
        'Asuka quase morre',
        'Flashback de sua infância'
      ],
      psychologicalThemes: 'Arrogância como defesa, trauma infantil, necessidade de validação',
      characterDevelopment: 'Primeiros vislumbres do trauma por trás da persona de Asuka',
      icon: <FaTint />,
      color: '#2196f3'
    },
    {
      id: 9,
      number: '09',
      title: 'Both of You, Dance Like You Want to Win!',
      japaneseTitle: '瞬間、心、重ねて',
      synopsis: 'Shinji e Asuka devem sincronizar perfeitamente para derrotar o 9º Anjo, Matarael.',
      detailedAnalysis: 'Metáfora do relacionamento humano como dança. Shinji e Asuka devem superar suas diferenças e inseguranças para trabalhar juntos.',
      keyMoments: [
        'Ataque do Anjo Matarael',
        'Necessidade de sincronização perfeita',
        'Treinamento intensivo',
        'Conflitos de personalidade',
        'Momento de breakthrough na sincronização',
        'Vitória através da cooperação'
      ],
      psychologicalThemes: 'Harmonia, sincronização emocional, superação de diferenças',
      characterDevelopment: 'Shinji e Asuka aprendem a trabalhar juntos',
      icon: <FaMusic />,
      color: '#9c27b0'
    },
    {
      id: 10,
      number: '10',
      title: 'Magma Diver',
      japaneseTitle: 'マグマダイバー',
      synopsis: 'O 10º Anjo, Sahaquiel, ataca do espaço, forçando uma defesa global coordenada.',
      detailedAnalysis: 'Escala épica da ameaça e a fragilidade da humanidade. Mostra o peso das decisões de Misato como comandante.',
      keyMoments: [
        'Anjo atacando da órbita',
        'Preparação global',
        'Plano arriscado de Misato',
        'Todos os EVAs em ação',
        'Momento de sacrifício heroico',
        'Vitória com grandes custos'
      ],
      psychologicalThemes: 'Sacrifício, responsabilidade de comando, união global',
      characterDevelopment: 'Misato mostra o peso de suas decisões',
      icon: <FaCloud />,
      color: '#607d8b'
    },
    {
      id: 11,
      number: '11',
      title: 'The Day Tokyo-3 Stood Still',
      japaneseTitle: '静止した闇の中で',
      synopsis: '11º Anjo, Iruel, infecta o sistema computacional da NERV, desativando todos os sistemas.',
      detailedAnalysis: 'Explora a dependência da tecnologia e vulnerabilidade dos sistemas. Mostra os personagens em seu estado mais básico, sem tecnologia.',
      keyMoments: [
        'Anjo infecta os computadores',
        'Sistemas da NERV falham',
        'Pilotos isolados',
        'Ritsuko tenta conter o vírus',
        'Solução criativa',
        'Ameaça interna revelada'
      ],
      psychologicalThemes: 'Dependência tecnológica, vulnerabilidade, improvisação',
      characterDevelopment: 'Personagens mostram resiliência sob pressão',
      icon: <FaRobot />,
      color: '#795548'
    },
    {
      id: 12,
      number: '12',
      title: 'She said, "Don\'t make others suffer for your personal hatred."',
      japaneseTitle: '奇跡の価値は',
      synopsis: 'Kaji investiga os segredos da NERV enquanto o 12º Anjo, Leliel, absorve a Unidade-01.',
      detailedAnalysis: 'Exploração dos segredos e conspirações. Shinji enfrenta sua própria consciência dentro do Anjo.',
      keyMoments: [
        'Investigações de Kaji',
        'Ataque do Anjo Leliel',
        'Unidade-01 absorvida',
        'Shinji dentro do Dirac Sea',
        'Monólogo interior de Shinji',
        'Escape milagroso'
      ],
      psychologicalThemes: 'Consciência, identidade, segredos e revelações',
      characterDevelopment: 'Shinji enfrenta seus medos mais profundos',
      icon: <FaEye />,
      color: '#673ab7'
    },
    {
      id: 13,
      number: '13',
      title: 'Lilliputian Hitcher',
      japaneseTitle: '使徒、侵入',
      synopsis: '13º Anjo, Bardiel, infecta a Unidade-03, forçando Shinji a lutar contra outro EVA.',
      detailedAnalysis: 'Dilema moral extremo. Shinji deve escolher entre seguir ordens e sua humanidade.',
      keyMoments: [
        'Teste da Unidade-03',
        'Infecção pelo Anjo',
        'Toji como Quinto Filho',
        'Ordem para destruir o EVA',
        'Shinji se recusa a lutar',
        'Gendo assume o controle'
      ],
      psychologicalThemes: 'Dilema moral, obediência vs humanidade, trauma',
      characterDevelopment: 'Shinji enfrenta seu limite moral',
      icon: <FaCross />,
      color: '#f44336'
    },
    {
      id: 14,
      number: '14',
      title: 'Weaving a Story',
      japaneseTitle: 'ゼーレ、魂の座',
      synopsis: 'Episódio recapitulativo que explica o Second Impact, a criação dos EVAs e os objetivos da SEELE.',
      detailedAnalysis: 'Exposição crucial do lore. Revela a verdade por trás dos eventos e motivações dos personagens.',
      keyMoments: [
        'Explicação do Second Impact',
        'Origem dos EVAs',
        'Objetivos da SEELE',
        'Projeto de Complementação Humana',
        'Verdade sobre Rei',
        'Planos de Gendo'
      ],
      psychologicalThemes: 'Verdade, manipulação, destino da humanidade',
      characterDevelopment: 'Auditório ganha compreensão do universo',
      icon: <FaBookDead />,
      color: '#3f51b5'
    },
    {
      id: 15,
      number: '15',
      title: 'Those women longed for the touch of others\' lips, and thus invited their kisses.',
      japaneseTitle: '嘘と沈黙',
      synopsis: 'Asuka enfrenta uma crise de sincronização enquanto o 15º Anjo, Arael, ataca sua mente.',
      detailedAnalysis: 'Exploração do trauma psicológico de Asuka. Violação mental e exposição de suas inseguranças mais profundas.',
      keyMoments: [
        'Queda na sincronização de Asuka',
        'Ataque mental do Anjo',
        'Flashbacks traumáticos',
        'Vulnerabilidade total de Asuka',
        'Shinji tenta ajudá-la',
        'Colapso psicológico'
      ],
      psychologicalThemes: 'Trauma, violação mental, vulnerabilidade',
      characterDevelopment: 'Asuka quebra completamente',
      icon: <FaBrain />,
      color: '#e91e63'
    },
    {
      id: 16,
      number: '16',
      title: 'Splitting of the Breast',
      japaneseTitle: '死に至る病、そして',
      synopsis: '16º Anjo, Armisael, tenta se fundir com Rei, forçando Shinji a confrontar seus sentimentos por ela.',
      detailedAnalysis: 'Exploração da natureza de Rei e relação com Shinji. Confronto com a mortalidade e conexão humana.',
      keyMoments: [
        'Ataque do Anjo Armisael',
        'Fusão com Rei',
        'Shinji resgata Rei',
        'Revelações sobre a natureza de Rei',
        'Momento de conexão profunda',
        'Sacrifício de Rei'
      ],
      psychologicalThemes: 'Amor, sacrifício, identidade',
      characterDevelopment: 'Shinji reconhece seus sentimentos por Rei',
      icon: <FaHeartbeat />,
      color: '#00bcd4'
    },
    {
      id: 17,
      number: '17',
      title: 'Fourth Child',
      japaneseTitle: '四人目の適格者',
      synopsis: 'Kaworu Nagisa chega como o Quinto Filho e rapidamente forma uma conexão com Shinji.',
      detailedAnalysis: 'Introdução de Kaworu e exploração de sua natureza ambígua. Conexão homoerótica e filosófica com Shinji.',
      keyMoments: [
        'Chegada de Kaworu',
        'Conexão imediata com Shinji',
        'Discussões filosóficas',
        'Kaworu toca piano para Shinji',
        'Dúvidas sobre sua natureza',
        'Vínculo emocional profundo'
      ],
      psychologicalThemes: 'Amor, destino, natureza humana',
      characterDevelopment: 'Shinji encontra aceitação genuína',
      icon: <FaMusic />,
      color: '#9c27b0'
    },
    {
      id: 18,
      number: '18',
      title: 'The Choice of Life',
      japaneseTitle: '命の選択を',
      synopsis: 'Kaworu se revela como o 17º Anjo, Tabris, e Shinji deve enfrentá-lo.',
      detailedAnalysis: 'Clímax emocional da série. Dilema entre amor e dever, humanidade e destino.',
      keyMoments: [
        'Revelação de Kaworu',
        'Descida ao Terminal Dogma',
        'Confronto final',
        'Kaworu pede para ser morto',
        'Shinji destrói Kaworu',
        'Trauma resultante'
      ],
      psychologicalThemes: 'Amor vs dever, livre arbítrio, trauma',
      characterDevelopment: 'Shinji comete um ato de amor que destrói',
      icon: <FaHandRock />,
      color: '#ff1744'
    },
    {
      id: 19,
      number: '19',
      title: 'A Man\'s Battle',
      japaneseTitle: '男の戰い',
      synopsis: 'SEELE tenta assumir o controle da NERV, levando a um conflito interno.',
      detailedAnalysis: 'Conflito de poder e revelação de traições. Personagens são forçados a escolher lados.',
      keyMoments: [
        'Ataque da SEELE',
        'Traição revelada',
        'Batalha interna',
        'Sacrifício de personagens',
        'Gendo revela seus planos',
        'Queda da NERV'
      ],
      psychologicalThemes: 'Traição, poder, lealdade',
      characterDevelopment: 'Alianças são testadas e quebradas',
      icon: <FaBalanceScale />,
      color: '#ff9800'
    },
    {
      id: 20,
      number: '20',
      title: 'He was aware that he was still a child.',
      japaneseTitle: '心のかたち 人のかたち',
      synopsis: 'Shinji reflete sobre suas ações e relações enquanto o Instrumentality Project começa.',
      detailedAnalysis: 'Monólogo interior profundo. Shinji confronta suas falhas e medos.',
      keyMoments: [
        'Reflexão de Shinji',
        'Memórias de infância',
        'Confronto com seus pais',
        'Dúvidas existenciais',
        'Início do Third Impact',
        'Decisão final'
      ],
      psychologicalThemes: 'Arrependimento, crescimento, aceitação',
      characterDevelopment: 'Shinji enfrenta sua verdadeira natureza',
      icon: <FaQuestion />,
      color: '#607d8b'
    },
    {
      id: 21,
      number: '21',
      title: 'The Birth of NERV',
      japaneseTitle: 'ネルフ、誕生',
      synopsis: 'Episódio que mostra os eventos que levaram à formação da NERV e os experimentos iniciais.',
      detailedAnalysis: 'História de origem que conecta todos os pontos da trama.',
      keyMoments: [
        'Experimentos da Gehirn',
        'Morte de Yui',
        'Criação de Rei',
        'Formação da NERV',
        'Planos de Gendo',
        'Segredos revelados'
      ],
      psychologicalThemes: 'Origem, culpa, ambição',
      characterDevelopment: 'Entendimento das motivações dos antagonistas',
      icon: <FaCog />,
      color: '#3f51b5'
    },
    {
      id: 22,
      number: '22',
      title: 'Don\'t Be',
      japaneseTitle: 'せめて、人間らしく',
      synopsis: 'Asuka tenta se reconectar com sua mãe enquanto enfrenta o colapso final.',
      detailedAnalysis: 'Exploração do trauma materno e busca por identidade.',
      keyMoments: [
        'Asuka em coma',
        'Memórias da mãe',
        'Tentativa de reconciliação',
        'Colapso psicológico',
        'Última batalha',
        'Aceitação final'
      ],
      psychologicalThemes: 'Maternidade, identidade, aceitação',
      characterDevelopment: 'Asuka encontra paz',
      icon: <FaUserFriends />,
      color: '#ff4081'
    },
    {
      id: 23,
      number: '23',
      title: 'Rei III',
      japaneseTitle: '涙',
      synopsis: 'Rei se sacrifica para salvar Shinji, revelando sua verdadeira natureza.',
      detailedAnalysis: 'Clímax do arco de Rei e revelação de seu propósito.',
      keyMoments: [
        'Sacrifício de Rei',
        'Revelação de sua natureza',
        'Shinji testemunha sua morte',
        'Rei III assume',
        'Mudança na dinâmica',
        'Preparação para o final'
      ],
      psychologicalThemes: 'Sacrifício, amor, destino',
      characterDevelopment: 'Rei encontra agência e propósito',
      icon: <FaGhost />,
      color: '#00bcd4'
    },
    {
      id: 24,
      number: '24',
      title: 'The Beginning and the End, or "Knockin\' on Heaven\'s Door"',
      japaneseTitle: '最後のシ者',
      synopsis: 'O início do Third Impact e as escolhas finais dos personagens.',
      detailedAnalysis: 'Preparação para o clímax final e resolução de arcos.',
      keyMoments: [
        'Início do Third Impact',
        'Escolhas dos personagens',
        'Confronto final',
        'Revelações finais',
        'Preparação para o fim',
        'Últimas palavras'
      ],
      psychologicalThemes: 'Fim, começo, transcendência',
      characterDevelopment: 'Personagens tomam suas decisões finais',
      icon: <FaChurch />,
      color: '#673ab7'
    },
    {
      id: 25,
      number: '25',
      title: 'Do you love me?',
      japaneseTitle: '終わる世界',
      synopsis: 'Primeira parte do final psicológico, explorando as mentes dos personagens.',
      detailedAnalysis: 'Viagem através das psiques dos personagens e suas inseguranças.',
      keyMoments: [
        'Mergulho nas mentes',
        'Confronto com medos',
        'Autoanálise',
        'Quebra da quarta parede',
        'Perguntas existenciais',
        'Preparação para conclusão'
      ],
      psychologicalThemes: 'Autoaceitação, amor próprio, realidade',
      characterDevelopment: 'Personagens confrontam suas verdades',
      icon: <FaHeartbeat />,
      color: '#e91e63'
    },
    {
      id: 26,
      number: '26',
      title: 'Take care of yourself.',
      japaneseTitle: '世界の中心でアイを叫んだけもの',
      synopsis: 'Conclusão psicológica e mensagem final sobre autoaceitação.',
      detailedAnalysis: 'Mensagem meta sobre criação de anime e autoaceitação.',
      keyMoments: [
        'Congratulações cena',
        'Mensagem de autoaceitação',
        'Breaking do quarto parede',
        'Conclusão aberta',
        'Últimas palavras',
        'Créditos finais'
      ],
      psychologicalThemes: 'Autoaceitação, crescimento, futuro',
      characterDevelopment: 'Shinji aceita a si mesmo',
      icon: <FaCrown />,
      color: '#4caf50'
    }
  ];

  // Teorias populares (agora somente leitura)
  const theories = [
    {
      id: 1,
      title: 'A Verdadeira Natureza dos Anjos',
      author: 'Dr. Akagi (Análise Oficial)',
      content: 'Os Anjos não são inimigos, mas sim formas alternativas de vida tentando se reunir com Adão/Lilith. Cada Anjo representa um aspecto diferente da consciência coletiva.',
      likes: 'Análise Canônica',
      comments: 'Confirmado nos Dead Sea Scrolls',
      type: 'canon',
      icon: <FaPray />,
      color: '#4caf50'
    },
    {
      id: 2,
      title: 'O Significado do Third Impact',
      author: 'Documentos SEELE (Classificado)',
      content: 'O Third Impact não é destruição, mas transcendência. A fusão de todas as almas humanas em uma única entidade consciente, eliminando o AT Field individual.',
      likes: 'Objetivo Oficial',
      comments: 'Projeto de Complementação Humana',
      type: 'canon',
      icon: <FaHandsHelping />,
      color: '#673ab7'
    },
    {
      id: 3,
      title: 'Rei Ayanami: Clone ou Reencarnação?',
      author: 'Relatório NERV (Nível 9)',
      content: 'Rei não é simplesmente um clone. É um receptáculo contendo a alma de Lilith, criado a partir do DNA de Yui Ikari. Cada Rei sucessiva mantém memórias das anteriores.',
      likes: 'Dados Classificados',
      comments: 'Experimento Marduk',
      type: 'canon',
      icon: <FaDna />,
      color: '#00bcd4'
    },
    {
      id: 4,
      title: 'Kaworu: Último Anjo ou Primeiro Humano?',
      author: 'Registros SEELE',
      content: 'Kaworu Nagisa, o 17º Anjo Tabris, foi criado como o "Anjo da Música" e representa o livre arbítrio. Ele escolheu a morte para dar à humanidade a chance de escolher seu próprio destino.',
      likes: 'Análise Teológica',
      comments: 'Referência a Judas Iscariotes',
      type: 'canon',
      icon: <FaMusic />,
      color: '#9c27b0'
    },
    {
      id: 5,
      title: 'O Trauma Coletivo do Second Impact',
      author: 'Relatório da ONU',
      content: 'O Second Impact causou não apenas dano físico, mas trauma psicológico coletivo que afetou toda a humanidade. Isso explica a depressão e alienação presentes na sociedade de Evangelion.',
      likes: 'Análise Psicológica',
      comments: 'Estudos pós-trauma',
      type: 'analysis',
      icon: <FaBrain />,
      color: '#ff9800'
    }
  ];

  // Função para renderizar o episódio selecionado
  const renderSelectedEpisode = () => {
    const episode = episodes.find(ep => ep.id === selectedEpisode) || episodes[0];
    
    return (
      <div className="episode-detail-container">
        <div className="episode-header-large">
          <div className="episode-number-large" style={{ color: episode.color }}>
            {episode.number}
          </div>
          <div className="episode-title-section">
            <h2>{episode.title}</h2>
            <p className="japanese-title">{episode.japaneseTitle}</p>
          </div>
        </div>

        <div className="episode-content-grid">
          <div className="episode-synopsis">
            <h3><FaQuoteLeft /> Sinopse</h3>
            <p>{episode.synopsis}</p>
          </div>

          <div className="episode-analysis">
            <h3><FaStar /> Análise Detalhada</h3>
            <p>{episode.detailedAnalysis}</p>
          </div>

          <div className="episode-key-moments">
            <h3><FaExclamationTriangle /> Momentos-Chave</h3>
            <ul>
              {episode.keyMoments.map((moment, index) => (
                <li key={index}>{moment}</li>
              ))}
            </ul>
          </div>

          <div className="episode-themes">
            <h3><FaBrain /> Temas Psicológicos</h3>
            <p>{episode.psychologicalThemes}</p>
          </div>

          <div className="episode-development">
            <h3><FaUserFriends /> Desenvolvimento de Personagem</h3>
            <p>{episode.characterDevelopment}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="story-container">
      {/* Cabeçalho */}
      <div className="story-header">
        <h1>HISTÓRIA COMPLETA DE <span className="eva-red">EVANGELION</span></h1>
        <p className="section-subtitle">Todos os episódios, eventos da timeline e análises canônicas</p>
        <div className="disclaimer">
          <FaExclamationTriangle /> Esta é uma página informativa. Para discussões e teorias, visite a seção de Comunidade.
        </div>
      </div>

      {/* Tabs de navegação */}
      <div className="story-tabs">
        <button 
          className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('timeline')}
          style={activeTab === 'timeline' ? { background: 'linear-gradient(45deg, #ff1744, #c2185b)' } : {}}
        >
          <FaCalendarAlt /> Linha do Tempo
        </button>
        <button 
          className={`tab-btn ${activeTab === 'episodes' ? 'active' : ''}`}
          onClick={() => setActiveTab('episodes')}
          style={activeTab === 'episodes' ? { background: 'linear-gradient(45deg, #00bcd4, #0097a7)' } : {}}
        >
          <FaFilm /> Episódios (1-26)
        </button>
        <button 
          className={`tab-btn ${activeTab === 'theories' ? 'active' : ''}`}
          onClick={() => setActiveTab('theories')}
          style={activeTab === 'theories' ? { background: 'linear-gradient(45deg, #9c27b0, #7b1fa2)' } : {}}
        >
          <FaLightbulb /> Análises Canônicas
        </button>
      </div>

      {/* Conteúdo baseado na tab selecionada */}
      {activeTab === 'timeline' && (
        <div className="timeline-section">
          <div className="timeline-content">
            {timelineEvents.map((event, idx) => (
              <div 
                key={event.id} 
                className={`timeline-event ${idx === activeEvent ? 'active' : ''} ${event.type}`}
              >
                <div className="event-year" style={{ background: event.color }}>
                  {event.year}
                </div>
                <div className="event-content eva-card" style={{ borderColor: event.color }}>
                  <div className="event-icon" style={{ color: event.color }}>
                    {event.icon}
                  </div>
                  <h3>{event.title}</h3>
                  <p>{event.description}</p>
                  <div className="event-meta">
                    <span className="episode" style={{ background: event.color }}>
                      {event.episode}
                    </span>
                    <div className="characters">
                      {event.characters.map((char, i) => (
                        <span key={i} className="character-tag">{char}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'episodes' && (
        <div className="episodes-section">
          {/* Episódio selecionado em detalhes */}
          {renderSelectedEpisode()}

          {/* Grade de episódios */}
          <div className="episodes-grid">
            {episodes.map(episode => (
              <div 
                key={episode.id} 
                className={`episode-card-mini ${selectedEpisode === episode.id ? 'selected' : ''}`}
                onClick={() => setSelectedEpisode(episode.id)}
                style={{ 
                  borderColor: episode.color,
                  background: selectedEpisode === episode.id ? `${episode.color}20` : 'transparent'
                }}
              >
                <div className="episode-mini-header">
                  <div className="episode-mini-number" style={{ color: episode.color }}>
                    {episode.number}
                  </div>
                  <div className="episode-mini-info">
                    <h4>{episode.title}</h4>
                    <p className="episode-mini-synopsis">{episode.synopsis.substring(0, 80)}...</p>
                  </div>
                </div>
                <div className="episode-mini-icon" style={{ color: episode.color }}>
                  {episode.icon}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'theories' && (
        <div className="theories-section">
          <div className="theories-header">
            <h2>ANÁLISES CANÔNICAS E DOCUMENTOS</h2>
            <p>Informações oficiais baseadas em material canônico</p>
          </div>
          
          <div className="theories-grid">
            {theories.map(theory => (
              <div 
                key={theory.id} 
                className="theory-card eva-card"
                style={{ borderColor: theory.color }}
              >
                <div className="theory-header">
                  <div className="theory-icon" style={{ color: theory.color }}>
                    {theory.icon}
                  </div>
                  <div className="theory-title-section">
                    <h3>{theory.title}</h3>
                    <p className="theory-author">
                      <span className="theory-type" style={{ background: theory.color }}>
                        {theory.type === 'canon' ? 'CANÔNICO' : 'ANÁLISE'}
                      </span>
                      {theory.author}
                    </p>
                  </div>
                </div>
                
                <p className="theory-content">{theory.content}</p>
                
                <div className="theory-stats">
                  <span className="theory-likes" style={{ color: theory.color }}>
                    📚 {theory.likes}
                  </span>
                  <span className="theory-comments" style={{ color: theory.color }}>
                    🔍 {theory.comments}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer informativo */}
      <div className="story-footer">
        <h3>INFORMAÇÃO COMPLETA E CANÔNICA</h3>
        <p>
          Esta página contém toda a informação oficial dos 26 episódios de Neon Genesis Evangelion, 
          incluindo a série original, eventos da timeline e análises baseadas em material canônico.
        </p>
        <div className="footer-info">
          <p><strong>Status:</strong> Informação apenas para leitura</p>
          <p><strong>Fonte:</strong> Evangelion Series, Dead Sea Scrolls, Classified NERV Documents</p>
          <p><strong>Para discussões:</strong> Visite a seção de Comunidade para teorias de fãs</p>
        </div>
      </div>
    </div>
  );
};

export default Story;