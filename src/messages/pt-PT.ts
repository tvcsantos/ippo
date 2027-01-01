import type { Messages } from './en.ts';

const sessions = (count: number) =>
  count === 1 ? '1 sessão' : `${count} sessões`;
const exercises = (count: number) =>
  count === 1 ? '1 exercício' : `${count} exercícios`;
const days = (count: number) => (count === 1 ? '1 dia' : `${count} dias`);

const transition = {
  name: 'Mudança de linguagem',
  description: 'Quero compará-la com uma linguagem que já conheço.',
};

/** European Portuguese. It addresses the learner as "tu". */
export const messages: Messages = {
  date: (date) =>
    date.toLocaleDateString('pt-PT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  sessions,
  days,
  exercises,
  dailyGoalReached: 'Objetivo diário atingido.',
  streak: (count) => `${days(count)} ${count === 1 ? 'seguido' : 'seguidos'}`,
  loading: 'A carregar…',
  tryAgain: 'Tentar de novo',
  continue: 'Continuar',
  cancel: 'Cancelar',
  notNow: 'Agora não',
  downloadBackup: 'Transferir cópia de segurança',

  errors: {
    storage:
      'O Ippo não consegue abrir o armazenamento neste navegador, por isso não foi possível guardar o teu progresso. Experimenta sair da navegação privada e recarregar a página.',
    loading:
      'O Ippo não conseguiu carregar as lições. Verifica a ligação à Internet e recarrega a página.',
    saving:
      'Não foi possível guardar o teu progresso mais recente, e vais perdê-lo se fechares o Ippo. Liberta algum espaço neste dispositivo e tenta de novo.',
    language: (name) =>
      `O Ippo não conseguiu carregar este idioma: ${name}. Verifica a ligação à Internet e recarrega a página.`,
    reload: 'Recarregar',
    course: (name) =>
      `Não foi possível transferir o curso ${name}. Da primeira vez, é precisa uma ligação à Internet. O teu progresso está guardado.`,
  },

  navigation: {
    label: 'Principal',
    home: 'Início',
    path: 'Percurso',
    practice: 'Praticar',
    profile: 'Perfil',
    settings: 'Definições',
  },

  titles: {
    welcome: 'Boas-vindas',
    courses: 'Cursos',
    enrol: 'Novo curso',
    lesson: 'Lição',
    review: 'Revisão',
    placement: 'Teste inicial',
  },

  language: {
    label: 'Idioma',
    note: 'As lições que ainda não estão traduzidas aparecem em inglês.',
    courseInEnglish: 'Por agora, as lições estão em inglês.',
    lessonsInEnglish: (count) =>
      count === 1
        ? 'Por agora, 1 lição está em inglês.'
        : `Por agora, ${count} lições estão em inglês.`,
    lessonInEnglish: 'Por agora, em inglês',
  },

  courses: {
    lessons: (count) => (count === 1 ? '1 lição' : `${count} lições`),
    current: 'A aprender agora',
    continue: (course) => `Continuar ${course}`,
    learn: (course) => `Aprender ${course}`,
    missing: 'Falta algum tema?',
    help: 'Ajuda a escrever um curso no GitHub.',
  },

  enrol: {
    start: 'Começar a aprender',
    quiz: (course, questions) =>
      `Já sabes alguma coisa de ${course}? Responde a ${questions} perguntas, no máximo, para saltar o que já sabes.`,
    takeQuiz: 'Fazer primeiro o teste',
    skip: 'Saltar e começar do zero',
  },

  onboarding: {
    introduction: (course) =>
      `Aprende ${course ?? 'o que quiseres'}, um pequeno passo de cada vez. É grátis, não precisas de conta e o teu progresso fica neste dispositivo.`,
    course: 'O que queres aprender?',
    restore: 'Já usaste o Ippo?',
  },

  goal: {
    label: 'Quanto queres fazer por dia?',
    note: 'Uma sessão é uma lição ou uma revisão, e costuma demorar menos de 10 minutos.',
  },

  modes: {
    label: (course) => `Como queres fazer o curso ${course}?`,
    familiar: 'Que linguagem conheces melhor?',
    noComparisons: (language, available) =>
      `Ainda não há comparações com ${language}, por isso vais ver as explicações normais. Disponível agora: ${available}.`,
    programming: {
      scratch: {
        name: 'Do zero',
        description: 'Nunca programei.',
      },
      experienced: {
        name: 'Com experiência em programação',
        description: 'Sei programar, mas esta linguagem é nova para mim.',
      },
      transition,
      refresher: {
        name: 'Relembrar',
        description: 'Conheço esta linguagem. Quero começar pelos exercícios.',
      },
    },
    general: {
      scratch: {
        name: 'Do zero',
        description: 'Este tema é novo para mim.',
      },
      experienced: {
        name: 'Com alguma experiência',
        description: 'Sei o básico. Prefiro explicações curtas.',
      },
      transition,
      refresher: {
        name: 'Relembrar',
        description: 'Conheço este tema. Quero começar pelos exercícios.',
      },
    },
  },

  home: {
    today: 'Hoje',
    goal: 'Objetivo diário',
    goalReached: 'Objetivo diário atingido. Tudo o que fizeres a mais é bónus.',
    progress: (done, goal) =>
      `${done} de ${goal} ${goal === 1 ? 'sessão feita' : 'sessões feitas'}`,
    level: (level, xp) => `Nível ${level} · ${xp} XP`,
    review: 'Hora de rever',
    reviewReason: (count, concepts) =>
      `${exercises(count)} para te ajudar a lembrar: ${concepts}.`,
    startReview: 'Começar revisão',
    upToDate: 'Tens tudo em dia',
    nextReview: (date) =>
      `Próxima revisão: ${date}. Até lá, podes praticar o que quiseres.`,
    noMoreLessons: 'Ainda não há mais lições. Podes praticar o que quiseres.',
    choosePractice: 'Escolher o que praticar',
    suggestion: 'Sugestão',
    backup:
      '**Protege o teu progresso.** Está guardado apenas neste navegador. Com uma cópia de segurança, podes recuperá-lo ou passá-lo para outro dispositivo.',
  },

  lesson: {
    minutes: (minutes) => `Cerca de ${minutes} minutos`,
    unreviewed: 'Ainda não revista pela comunidade',
    easierAfter: (concepts) =>
      `Mais fácil depois de: ${concepts}. Mesmo assim, podes começar já.`,
    continue: 'Continuar lição',
    again: 'Praticar de novo',
    start: 'Começar lição',
  },

  path: {
    title: (course) => `Percurso: ${course}`,
    quiz: (course) => `Já sabes alguma coisa de ${course}?`,
    quizNote: (questions) =>
      `Responde a ${questions} perguntas, no máximo, para saltar o que já sabes.`,
    takeQuiz: 'Fazer o teste',
    inProgress: 'Em curso',
    reviewDue: 'Concluída, com revisão por fazer',
    completed: 'Concluída',
    known: 'Já sabes isto',
    available: 'Pronta a começar',
    needsPrerequisites: 'Baseia-se noutras lições',
  },

  practice: {
    nothingYet:
      'Aqui praticas o que já aprendeste. Termina a tua primeira lição e depois volta cá.',
    due: {
      title: 'Revisões de hoje',
      description: 'Conceitos que estás prestes a esquecer.',
      empty: 'Não há nada para rever hoje.',
      action: 'Começar revisões',
    },
    mistakes: {
      title: 'Erros',
      description:
        'Para eliminares um erro, acerta à primeira e sem usar a pista.',
      empty: 'Não tens erros por corrigir.',
      action: 'Rever erros',
    },
    weak: {
      title: 'Conceitos a reforçar',
      description: 'Primeiro, o que sabes pior.',
      empty: 'Não tens conceitos a reforçar neste momento.',
      action: 'Reforçar conceitos',
    },
    random: {
      title: 'Mistura',
      description: 'Uma surpresa com tudo o que já aprendeste.',
      empty: '',
      action: 'Começar mistura',
    },
    oneTopic: 'Um só tópico',
    topic: 'Tópico',
    practiseTopic: 'Praticar tópico',
  },

  profile: {
    title: 'O teu progresso',
    lessons: 'Lições concluídas',
    reviews: 'Revisões concluídas',
    answers: 'Exercícios respondidos',
    rightFirstTime: 'Certos à primeira',
    level: (level) => `Nível ${level}`,
    progressTo: (level) => `Progresso para o nível ${level}`,
    xp: (missing, level, total) =>
      `${missing} XP para o nível ${level} · ${total} XP no total`,
    currentStreak: 'Dias seguidos',
    longestStreak: 'Recorde',
    activity: 'Últimas quatro semanas',
    activeDays: (active, total) => `Atividade em ${days(active)} de ${total}.`,
    concepts: 'Conceitos',
    conceptsNote:
      'Cada pedra é um nível. Os níveis sobem quando acertas em dias diferentes.',
    conceptLevel: (concept) => `Nível de ${concept}`,
    notStarted: 'Por começar',
  },

  session: {
    leave: 'Sair',
    progress: 'Progresso da sessão',
    allDone: 'Todos os passos feitos',
    seeSummary: 'Ver resumo',
    report: 'Comunicar um problema',
    lessonComplete: 'Lição concluída',
    reviewComplete: 'Revisão concluída',
    rightFirstTime: (right, total) => `${right} de ${total} certos à primeira`,
    earned: (xp) => `Ganhaste ${xp} XP`,
    practised: 'O que praticaste',
    mistakes: 'Vale a pena rever',
    mistakesNote: 'Podes revê-los em Praticar.',
    backToHome: 'Voltar ao início',
  },

  placement: {
    known: 'Já sabes uma parte disto',
    beginning: 'O princípio é um bom sítio para começar',
    concepts: 'O Ippo pode pôr-te mais à frente nestes conceitos:',
    note: 'Todas as lições continuam abertas, por isso podes sempre voltar atrás.',
    skip: 'Saltar o que já sei',
    fromBeginning: 'Começar do princípio',
    firstLesson: 'Ir para a primeira lição',
  },

  exercise: {
    check: 'Verificar resposta',
    next: 'Seguinte',
    showHint: 'Mostrar pista',
    hint: 'Pista',
    remind: 'Relembrar',
    showAnswer: 'Mostrar resposta',
    dontKnow: 'Não sei',
    correct: 'Certo',
    answer: 'Aqui está a resposta',
    wrong: 'Ainda não',
    wrongCode:
      'Olha para o código mais uma vez, ou usa a pista se não souberes como avançar.',
    remark: (remark) => {
      switch (remark.kind) {
        case 'incomplete':
          return 'O que escolheste está certo, mas falta alguma coisa.';
        case 'items-in-place':
          return remark.right === 0
            ? 'Ainda não há nada no sítio certo. O que tem de vir primeiro?'
            : `No sítio certo: ${remark.right} de ${remark.total}. O que mudarias de lugar?`;
        case 'pairs-right':
          return `Pares certos: ${remark.right} de ${remark.total}. Qual mudarias?`;
      }
    },
    comparedWith: (language) => `Comparação com ${language}`,
    chooseOne: 'Escolhe uma resposta',
    chooseAll: 'Escolhe todas as opções certas',
    trueOrFalse: 'Verdadeiro ou falso?',
    true: 'Verdadeiro',
    false: 'Falso',
    output: 'Resultado',
    yourOrder: 'A tua ordem',
    codeBlocks: 'Blocos de código',
    code: 'Código',
    codeIn: (language) => `Código em ${language}`,
    codeStart: 'Início do código',
    codeEnd: 'Fim do código',
    moveUp: (item) => `Mover para cima: ${item}`,
    moveDown: (item) => `Mover para baixo: ${item}`,
    moved: (position, total) => `Movido para a posição ${position} de ${total}`,
    pairing:
      'Escolhe um elemento e depois o seu par. Para mudares um par, escolhe um dos seus elementos.',
    items: 'Elementos',
    matches: 'Pares possíveis',
    paired: 'Par formado',
    pairRemoved: 'Par desfeito',
    pairedWith: ', faz par com',
    stones: (done, total) => `${done} de ${total}`,
  },

  settings: {
    learning: 'Aprendizagem',
    appearance: 'Aspeto',
    theme: 'Tema',
    sameAsDevice: 'Igual ao dispositivo',
    light: 'Claro',
    dark: 'Escuro',
    textSize: 'Tamanho do texto',
    standard: 'Normal',
    large: 'Grande',
    movement: 'Movimento',
    reduced: 'Reduzido',
    gamification: 'XP, níveis e dias seguidos',
    show: 'Mostrar',
    hide: 'Ocultar',
    gamificationNote: 'Ocultá-los não altera o teu progresso.',
    backup: 'Cópia de segurança',
    backupNote:
      'O teu progresso está guardado apenas neste navegador. Usa uma cópia de segurança para o protegeres ou para o passares para outro dispositivo.',
    lastBackup: (date) => `Última cópia de segurança: ${date}`,
    install: 'Instalar',
    about: 'Acerca do Ippo',
    aboutNote:
      'O Ippo é grátis e de código aberto. Não tem anúncios, contas nem rastreio.',
    project: 'Vê o projeto no GitHub.',
  },

  importBackup: {
    choose: 'Juntar progresso de uma cópia de segurança',
    question: 'Juntar esta cópia de segurança?',
    nothingNew: 'Este dispositivo já tem todo o progresso desta cópia.',
    changes: (added, total, xp) =>
      `Acrescenta ${added} ${added === 1 ? 'sessão concluída' : 'sessões concluídas'}. Vais ficar com ${sessions(total)} e ${xp} XP no total.`,
    nothingLost:
      'Não se perde nada do que está neste dispositivo. Ficam as definições alteradas mais recentemente.',
    add: 'Juntar cópia',
    added: 'Cópia de segurança adicionada.',
    problems: {
      'not-a-backup': 'Este ficheiro não é uma cópia de segurança do Ippo.',
      'newer-version':
        'Esta cópia de segurança vem de uma versão mais recente do Ippo. Atualiza o Ippo neste dispositivo e tenta de novo.',
      damaged:
        'Esta cópia de segurança está danificada, por isso nada foi importado.',
    },
  },

  install: {
    installed: 'O Ippo está instalado neste dispositivo e funciona offline.',
    prompt:
      'Instala o Ippo para o abrires como qualquer outra aplicação, mesmo offline.',
    action: 'Instalar o Ippo',
    shareMenu:
      'Para abrires o Ippo como qualquer outra aplicação, toca em **Partilhar** no navegador e depois em **Adicionar ao ecrã principal**.',
    browserMenu:
      'O Ippo funciona offline neste navegador. Para o abrires como qualquer outra aplicação, procura **Instalar** ou **Adicionar ao ecrã principal** no menu do navegador.',
  },
};
