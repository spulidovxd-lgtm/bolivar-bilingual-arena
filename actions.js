(() => {
  'use strict';

  const TOTAL_QUESTIONS = 12;
  const TIME_PER_QUESTION = 15;
  const BASE_POINTS = 100;
  const TIME_BONUS_PER_SEC = 10;
  const STREAK_BONUS = 25;
  const VICTORY_THRESHOLD = 6;
  const SOUND_STORAGE_KEY = 'bolivar_arena_sound';
  const OPTION_KEYS = ['A', 'B', 'C', 'D'];

  /**
   * Banco curado de 12 preguntas bidireccionales (6 idioms + 6 vocabulario académico)
   * diseñado para estudiantes de High School.
   */
  const QUESTION_BANK = [
    {
      id: 'idiom-break-the-ice',
      category: 'Idiom',
      enEs: {
        prompt: 'Break the ice',
        context: '"The teacher played a quick game to break the ice on the first day of class."',
        correct: 'Romper el hielo e iniciar la conversación con naturalidad',
        distractors: [
          'Interrumpir una reunión con una mala noticia',
          'Posponer un debate hasta el final del semestre',
          'Enfriar una discusión subiendo el tono de voz'
        ]
      },
      esEn: {
        prompt: 'Romper el hielo',
        context: 'Expresión usada para aliviar la tensión inicial entre personas que aún no se conocen.',
        correct: 'Break the ice',
        distractors: [
          'Bite the bullet',
          'Cut corners',
          'Miss the boat'
        ]
      },
      explanation: '«Break the ice» (romper el hielo) significa hacer o decir algo para reducir la incomodidad inicial y facilitar la interacción.'
    },
    {
      id: 'idiom-hit-nail-head',
      category: 'Idiom',
      enEs: {
        prompt: 'Hit the nail on the head',
        context: '"Your thesis statement hit the nail on the head regarding climate policy."',
        correct: 'Dar en el clavo; acertar exactamente en el punto clave',
        distractors: [
          'Cometer un error evidente por apresurarse',
          'Repetir un argumento sin aportar evidencia',
          'Evitar responder una pregunta difícil'
        ]
      },
      esEn: {
        prompt: 'Dar en el clavo',
        context: 'Indica que alguien describió o identificó con total precisión la causa de un problema.',
        correct: 'Hit the nail on the head',
        distractors: [
          'Beat around the bush',
          'Sit on the fence',
          'Spill the beans'
        ]
      },
      explanation: '«Hit the nail on the head» equivale a «dar en el clavo»: expresar exactamente la idea correcta o señalar la raíz de un asunto.'
    },
    {
      id: 'idiom-bite-the-bullet',
      category: 'Idiom',
      enEs: {
        prompt: 'Bite the bullet',
        context: '"I had to bite the bullet and finish the AP Biology lab report tonight."',
        correct: 'Afrontar una situación difícil con determinación sin evadirla',
        distractors: [
          'Rechazar una responsabilidad por considerarla injusta',
          'Improvisar una presentación sin haber estudiado',
          'Delegar el trabajo complicado a otro compañero'
        ]
      },
      esEn: {
        prompt: 'Afrontar algo difícil con valentía',
        context: 'Aceptar y realizar una tarea inevitable o incómoda sin seguir postergándola.',
        correct: 'Bite the bullet',
        distractors: [
          'Call it a day',
          'Pull someone’s leg',
          'Cost an arm and a leg'
        ]
      },
      explanation: '«Bite the bullet» describe el acto de armarse de valor para enfrentar algo inevitable, difícil o desagradable.'
    },
    {
      id: 'idiom-on-the-fence',
      category: 'Idiom',
      enEs: {
        prompt: 'On the fence',
        context: '"She is still on the fence about joining the debate club or robotics."',
        correct: 'Indeciso entre dos opciones o posturas',
        distractors: [
          'Totalmente convencido de una sola decisión',
          'Excluido de participar en una votación',
          'Molesto por una regla nueva del colegio'
        ]
      },
      esEn: {
        prompt: 'Estar indeciso entre dos opciones',
        context: 'Postura neutral o de duda cuando aún no se elige un bando o alternativa.',
        correct: 'On the fence',
        distractors: [
          'Under the weather',
          'Out of the blue',
          'On cloud nine'
        ]
      },
      explanation: 'Estar «on the fence» significa mantenerse sin tomar partido o dudar entre dos alternativas antes de decidir.'
    },
    {
      id: 'idiom-read-between-lines',
      category: 'Idiom',
      enEs: {
        prompt: 'Read between the lines',
        context: '"When analyzing the essay, you need to read between the lines to grasp the irony."',
        correct: 'Leer entre líneas; captar el mensaje implícito',
        distractors: [
          'Memorizar un texto palabra por palabra',
          'Leer en voz alta para mejorar la pronunciación',
          'Resumir únicamente los títulos de un artículo'
        ]
      },
      esEn: {
        prompt: 'Leer entre líneas',
        context: 'Comprender una intención oculta o significado que no se expresa de manera literal.',
        correct: 'Read between the lines',
        distractors: [
          'See eye to eye',
          'Get out of hand',
          'Burn the midnight oil'
        ]
      },
      explanation: '«Read between the lines» (leer entre líneas) es deducir el significado real o implícito más allá de las palabras literales.'
    },
    {
      id: 'idiom-cut-corners',
      category: 'Idiom',
      enEs: {
        prompt: 'Cut corners',
        context: '"If you cut corners on your citations, your research paper will lose credibility."',
        correct: 'Tomar atajos descuidados sacrificando la calidad',
        distractors: [
          'Reducir el tamaño de una presentación manteniendo el rigor',
          'Dividir un proyecto en etapas organizadas',
          'Mejorar un borrador con ayuda de un tutor'
        ]
      },
      esEn: {
        prompt: 'Tomar atajos sacrificando la calidad',
        context: 'Hacer algo rápido o más barato saltándose pasos necesarios del proceso.',
        correct: 'Cut corners',
        distractors: [
          'Go the extra mile',
          'Wrap your head around',
          'Break a leg'
        ]
      },
      explanation: '«Cut corners» significa ahorrar esfuerzo o tiempo saltándose estándares importantes, lo que suele afectar la calidad final.'
    },
    {
      id: 'acad-ubiquitous',
      category: 'Vocabulario Académico',
      enEs: {
        prompt: 'Ubiquitous',
        context: '"Smartphones have become ubiquitous in modern classrooms and daily communication."',
        correct: 'Ubicuo; presente en todas partes al mismo tiempo',
        distractors: [
          'Obsoleto; que cayó en desuso hace décadas',
          'Exclusivo; limitado a un grupo muy pequeño',
          'Controversial; que genera rechazo inmediato'
        ]
      },
      esEn: {
        prompt: 'Ubicuo / Omnipresente',
        context: 'Adjetivo formal para algo que parece existir o encontrarse en todos lados.',
        correct: 'Ubiquitous',
        distractors: [
          'Scarce',
          'Obsolete',
          'Clandestine'
        ]
      },
      explanation: '«Ubiquitous» (ubicuo) proviene del latín ubique y describe algo tan común que está presente en casi cualquier lugar.'
    },
    {
      id: 'acad-ephemeral',
      category: 'Vocabulario Académico',
      enEs: {
        prompt: 'Ephemeral',
        context: '"Social media trends are often ephemeral, fading within a few days."',
        correct: 'Efímero; de muy corta duración',
        distractors: [
          'Perpetuo; que permanece sin cambios por siglos',
          'Riguroso; basado en normas estrictas',
          'Tangible; que puede tocarse físicamente'
        ]
      },
      esEn: {
        prompt: 'Efímero / Pasajero',
        context: 'Término académico que describe fenómenos, modas o momentos muy breves.',
        correct: 'Ephemeral',
        distractors: [
          'Perpetual',
          'Resilient',
          'Meticulous'
        ]
      },
      explanation: '«Ephemeral» (efímero) se refiere a aquello que dura muy poco tiempo y desaparece rápidamente.'
    },
    {
      id: 'acad-mitigate',
      category: 'Vocabulario Académico',
      enEs: {
        prompt: 'Mitigate',
        context: '"Urban parks help mitigate the effects of extreme heat in large cities."',
        correct: 'Mitigar; reducir la gravedad o el impacto de algo',
        distractors: [
          'Intensificar; volver un problema más severo',
          'Ignorar; evitar analizar las consecuencias',
          'Duplicar; multiplicar un fenómeno por dos'
        ]
      },
      esEn: {
        prompt: 'Mitigar / Atenuar',
        context: 'Verbo formal usado en ciencias y ensayos para indicar disminución de daño o riesgo.',
        correct: 'Mitigate',
        distractors: [
          'Exacerbate',
          'Fabricate',
          'Proliferate'
        ]
      },
      explanation: '«Mitigate» (mitigar) significa hacer que algo dañino, doloroso o grave sea menos intenso o perjudicial.'
    },
    {
      id: 'acad-pragmatic',
      category: 'Vocabulario Académico',
      enEs: {
        prompt: 'Pragmatic',
        context: '"The student council adopted a pragmatic approach to balance the budget."',
        correct: 'Pragmático; enfocado en soluciones prácticas y realistas',
        distractors: [
          'Utópico; basado solo en ideales imposibles',
          'Impulsivo; guiado únicamente por emociones momentáneas',
          'Dogmático; incapaz de aceptar nueva evidencia'
        ]
      },
      esEn: {
        prompt: 'Pragmático / Práctico',
        context: 'Actitud o criterio orientado a resultados reales más que a teorías abstractas.',
        correct: 'Pragmatic',
        distractors: [
          'Dogmatic',
          'Frivolous',
          'Hypothetical'
        ]
      },
      explanation: '«Pragmatic» (pragmático) describe una manera sensata y realista de resolver problemas centrándose en lo que funciona en la práctica.'
    },
    {
      id: 'acad-corroborate',
      category: 'Vocabulario Académico',
      enEs: {
        prompt: 'Corroborate',
        context: '"Independent lab trials were conducted to corroborate the initial hypothesis."',
        correct: 'Corroborar; confirmar una afirmación con evidencia adicional',
        distractors: [
          'Refutar; demostrar que una teoría es falsa',
          'Omitir; dejar fuera datos relevantes',
          'Distorsionar; alterar los resultados originales'
        ]
      },
      esEn: {
        prompt: 'Corroborar / Respaldar con evidencia',
        context: 'Verbo clave en investigación científica e historia para validar hechos o testimonios.',
        correct: 'Corroborate',
        distractors: [
          'Refute',
          'Speculate',
          'Contradict'
        ]
      },
      explanation: '«Corroborate» (corroborar) significa aportar pruebas o testimonios que confirman y fortalecen una idea o hallazgo.'
    },
    {
      id: 'acad-ambiguous',
      category: 'Vocabulario Académico',
      enEs: {
        prompt: 'Ambiguous',
        context: '"An ambiguous essay prompt can confuse students about what argument to defend."',
        correct: 'Ambiguo; abierto a más de una interpretación',
        distractors: [
          'Inequívoco; claro y sin lugar a dudas',
          'Conciso; expresado en muy pocas palabras',
          'Irrefutable; imposible de contradecir'
        ]
      },
      esEn: {
        prompt: 'Ambiguo / Impreciso',
        context: 'Se aplica a enunciados poco claros que pueden entenderse de varias formas.',
        correct: 'Ambiguous',
        distractors: [
          'Explicit',
          'Unanimous',
          'Coherent'
        ]
      },
      explanation: '«Ambiguous» (ambiguo) describe un mensaje o término impreciso que admite múltiples interpretaciones distintas.'
    }
  ];

  // Referencias al DOM
  const dom = {
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    soundToggleLabel: document.getElementById('sound-toggle-label'),

    screens: {
      start: document.getElementById('start-screen'),
      quiz: document.getElementById('quiz-screen'),
      result: document.getElementById('result-screen')
    },
    modeCards: Array.from(document.querySelectorAll('.mode-card')),
    startBtn: document.getElementById('start-btn'),

    progressText: document.getElementById('progress-text'),
    progressFill: document.getElementById('progress-fill'),
    scoreValue: document.getElementById('score-value'),
    streakBadge: document.getElementById('streak-badge'),
    streakValue: document.getElementById('streak-value'),
    timerBadge: document.getElementById('timer-badge'),
    timerValue: document.getElementById('timer-value'),
    timerBarFill: document.getElementById('timer-bar-fill'),

    categoryBadge: document.getElementById('category-badge'),
    directionBadge: document.getElementById('direction-badge'),
    questionPrompt: document.getElementById('question-prompt'),
    questionContext: document.getElementById('question-context'),
    optionsGrid: document.getElementById('options-grid'),

    feedbackPanel: document.getElementById('feedback-panel'),
    feedbackStatus: document.getElementById('feedback-status'),
    feedbackExplanation: document.getElementById('feedback-explanation'),
    nextBtn: document.getElementById('next-btn'),

    resultRankBadge: document.getElementById('result-rank-badge'),
    resultTitle: document.getElementById('result-title'),
    resultSubtitle: document.getElementById('result-subtitle'),
    finalScore: document.getElementById('final-score'),
    finalCorrect: document.getElementById('final-correct'),
    finalAccuracy: document.getElementById('final-accuracy'),
    finalBestStreak: document.getElementById('final-best-streak'),
    reviewList: document.getElementById('review-list'),
    restartBtn: document.getElementById('restart-btn'),
    changeModeBtn: document.getElementById('change-mode-btn')
  };

  // Estado centralizado del juego
  const state = {
    mode: 'en-es',
    questions: [],
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: TIME_PER_QUESTION,
    timerId: null,
    isAnswered: false,
    soundEnabled: loadSoundPreference(),
    history: []
  };

  /**
   * Lee y guarda la preferencia de audio de forma segura.
   */
  function loadSoundPreference() {
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  }

  function saveSoundPreference(enabled) {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // Ignorar si el almacenamiento local está bloqueado
    }
  }

  /**
   * Motor de efectos de sonido sintetizados mediante Web Audio API.
   */
  const soundEngine = {
    ctx: null,

    getContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    playSequence(notes) {
      if (!state.soundEnabled) return;
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      notes.forEach(({ freq, endFreq, type = 'sine', duration = 0.14, delay = 0, gainValue = 0.12 }) => {
        const start = now + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        if (endFreq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
        }

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(gainValue, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      });
    },

    playCorrect(streak) {
      const notes = [
        { freq: 523.25, type: 'triangle', duration: 0.11, delay: 0, gainValue: 0.13 },
        { freq: 659.25, type: 'triangle', duration: 0.13, delay: 0.07, gainValue: 0.13 },
        { freq: 783.99, type: 'sine', duration: 0.18, delay: 0.14, gainValue: 0.14 }
      ];
      if (streak >= 2) {
        notes.push({ freq: 1046.5, type: 'sine', duration: 0.22, delay: 0.21, gainValue: 0.12 });
      }
      this.playSequence(notes);
    },

    playWrong() {
      this.playSequence([
        { freq: 311.13, endFreq: 261.63, type: 'triangle', duration: 0.15, delay: 0, gainValue: 0.14 },
        { freq: 220, endFreq: 174.61, type: 'triangle', duration: 0.22, delay: 0.11, gainValue: 0.13 }
      ]);
    },

    playTimeout() {
      this.playSequence([
        { freq: 523.25, type: 'square', duration: 0.09, delay: 0, gainValue: 0.06 },
        { freq: 392.0, type: 'square', duration: 0.09, delay: 0.12, gainValue: 0.06 },
        { freq: 261.63, endFreq: 220, type: 'triangle', duration: 0.24, delay: 0.24, gainValue: 0.12 }
      ]);
    },

    playVictory() {
      this.playSequence([
        { freq: 523.25, type: 'triangle', duration: 0.13, delay: 0, gainValue: 0.13 },
        { freq: 659.25, type: 'triangle', duration: 0.13, delay: 0.11, gainValue: 0.13 },
        { freq: 783.99, type: 'triangle', duration: 0.15, delay: 0.22, gainValue: 0.14 },
        { freq: 1046.5, type: 'sine', duration: 0.42, delay: 0.34, gainValue: 0.16 }
      ]);
    },

    playRoundEnd() {
      this.playSequence([
        { freq: 440.0, type: 'sine', duration: 0.14, delay: 0, gainValue: 0.1 },
        { freq: 523.25, type: 'sine', duration: 0.24, delay: 0.12, gainValue: 0.11 }
      ]);
    },

    playToggleOn() {
      this.playSequence([
        { freq: 659.25, type: 'sine', duration: 0.08, delay: 0, gainValue: 0.1 }
      ]);
    }
  };

  function updateSoundToggleUI() {
    const enabled = state.soundEnabled;
    dom.soundToggleBtn.classList.toggle('is-muted', !enabled);
    dom.soundToggleBtn.setAttribute('aria-pressed', String(enabled));
    dom.soundToggleBtn.setAttribute(
      'aria-label',
      enabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'
    );
    dom.soundToggleLabel.textContent = enabled ? 'Sonido' : 'Silencio';
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    saveSoundPreference(state.soundEnabled);
    updateSoundToggleUI();
    if (state.soundEnabled) {
      soundEngine.playToggleOn();
    }
  }

  /**
   * Baraja un arreglo usando Fisher-Yates sin modificar el original.
   */
  function shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Extrae la vista de pregunta correspondiente al modo activo.
   */
  function getModePayload(question, mode) {
    return mode === 'es-en' ? question.esEn : question.enEs;
  }

  /**
   * Cambia entre pantallas manteniendo accesibilidad y animaciones limpias.
   */
  function showScreen(targetName) {
    Object.entries(dom.screens).forEach(([name, element]) => {
      const isTarget = name === targetName;
      element.hidden = !isTarget;
      element.classList.toggle('is-active', isTarget);
    });
  }

  /**
   * Selecciona el modo de traducción (EN -> ES o ES -> EN).
   */
  function setMode(mode) {
    state.mode = mode === 'es-en' ? 'es-en' : 'en-es';
    dom.modeCards.forEach((card) => {
      const selected = card.dataset.mode === state.mode;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-checked', String(selected));
    });
  }

  /**
   * Detiene cualquier temporizador activo.
   */
  function stopTimer() {
    if (state.timerId !== null) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  /**
   * Actualiza los indicadores visuales del temporizador de 15 segundos.
   */
  function updateTimerUI() {
    dom.timerValue.textContent = `${state.timeLeft}s`;
    const percent = Math.max(0, (state.timeLeft / TIME_PER_QUESTION) * 100);
    dom.timerBarFill.style.width = `${percent}%`;

    const isWarning = state.timeLeft <= 6 && state.timeLeft > 3;
    const isDanger = state.timeLeft <= 3;

    dom.timerBadge.classList.toggle('is-warning', isWarning);
    dom.timerBadge.classList.toggle('is-danger', isDanger);
    dom.timerBarFill.classList.toggle('is-warning', isWarning);
    dom.timerBarFill.classList.toggle('is-danger', isDanger);
  }

  /**
   * Inicia la cuenta regresiva para la pregunta actual.
   */
  function startTimer() {
    stopTimer();
    state.timeLeft = TIME_PER_QUESTION;
    updateTimerUI();

    state.timerId = window.setInterval(() => {
      if (state.isAnswered) {
        stopTimer();
        return;
      }

      state.timeLeft -= 1;
      updateTimerUI();

      if (state.timeLeft <= 0) {
        stopTimer();
        handleTimeout();
      }
    }, 1000);
  }

  /**
   * Actualiza puntaje, racha y progreso en el HUD.
   */
  function updateHud() {
    const questionNumber = state.currentIndex + 1;
    dom.progressText.textContent = `Pregunta ${questionNumber} / ${TOTAL_QUESTIONS}`;
    dom.progressFill.style.width = `${(questionNumber / TOTAL_QUESTIONS) * 100}%`;
    dom.scoreValue.textContent = String(state.score);
    dom.streakValue.textContent = String(state.streak);
    dom.streakBadge.classList.toggle('is-hot', state.streak >= 2);
  }

  /**
   * Inicia una nueva partida de 12 preguntas barajadas.
   */
  function startGame() {
    stopTimer();
    state.questions = shuffleArray(QUESTION_BANK).slice(0, TOTAL_QUESTIONS);
    state.currentIndex = 0;
    state.score = 0;
    state.correctCount = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.isAnswered = false;
    state.history = [];

    showScreen('quiz');
    renderQuestion();
  }

  /**
   * Renderiza la pregunta actual y sus 4 opciones mezcladas.
   */
  function renderQuestion() {
    const question = state.questions[state.currentIndex];
    const payload = getModePayload(question, state.mode);
    const options = shuffleArray([payload.correct, ...payload.distractors]);

    state.isAnswered = false;
    updateHud();

    dom.categoryBadge.textContent = question.category;
    dom.categoryBadge.classList.toggle('is-academic', question.category !== 'Idiom');
    dom.directionBadge.textContent = state.mode === 'en-es' ? 'EN → ES' : 'ES → EN';

    dom.questionPrompt.textContent = payload.prompt;
    dom.questionContext.textContent = payload.context;

    dom.feedbackPanel.hidden = true;
    dom.feedbackPanel.classList.remove('is-correct', 'is-wrong');

    dom.optionsGrid.innerHTML = '';
    options.forEach((optionText, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.option = optionText;

      const keySpan = document.createElement('span');
      keySpan.className = 'option-key';
      keySpan.textContent = OPTION_KEYS[index];

      const textSpan = document.createElement('span');
      textSpan.className = 'option-text';
      textSpan.textContent = optionText;

      btn.append(keySpan, textSpan);
      btn.addEventListener('click', () => selectAnswer(optionText, btn));
      dom.optionsGrid.appendChild(btn);
    });

    startTimer();
  }

  /**
   * Procesa la selección de una respuesta y muestra retroalimentación inmediata.
   */
  function selectAnswer(selectedText, selectedBtn) {
    if (state.isAnswered) return;

    state.isAnswered = true;
    stopTimer();

    const question = state.questions[state.currentIndex];
    const payload = getModePayload(question, state.mode);
    const isCorrect = selectedText === payload.correct;
    let earnedPoints = 0;

    if (isCorrect) {
      state.correctCount += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) {
        state.bestStreak = state.streak;
      }
      const streakBonus = state.streak > 1 ? (state.streak - 1) * STREAK_BONUS : 0;
      earnedPoints = BASE_POINTS + state.timeLeft * TIME_BONUS_PER_SEC + streakBonus;
      state.score += earnedPoints;
      soundEngine.playCorrect(state.streak);
    } else {
      state.streak = 0;
      soundEngine.playWrong();
    }

    highlightOptions(payload.correct, selectedBtn, isCorrect);
    recordHistory(question, payload, isCorrect, false);
    updateHud();
    showFeedback({ isCorrect, isTimeout: false, earnedPoints, explanation: question.explanation });
  }

  /**
   * Maneja el agotamiento de los 15 segundos.
   */
  function handleTimeout() {
    if (state.isAnswered) return;

    state.isAnswered = true;
    state.streak = 0;

    const question = state.questions[state.currentIndex];
    const payload = getModePayload(question, state.mode);

    highlightOptions(payload.correct, null, false);
    recordHistory(question, payload, false, true);
    updateHud();
    soundEngine.playTimeout();
    showFeedback({ isCorrect: false, isTimeout: true, earnedPoints: 0, explanation: question.explanation });
  }

  /**
   * Aplica clases verde/rojo a las opciones y bloquea botones.
   */
  function highlightOptions(correctText, selectedBtn, isCorrect) {
    const buttons = Array.from(dom.optionsGrid.querySelectorAll('.option-btn'));
    buttons.forEach((btn) => {
      btn.disabled = true;
      const isThisCorrect = btn.dataset.option === correctText;

      if (isThisCorrect) {
        btn.classList.add('is-correct');
      } else if (btn === selectedBtn && !isCorrect) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dimmed');
      }
    });
  }

  function recordHistory(question, payload, isCorrect, isTimeout) {
    state.history.push({
      prompt: payload.prompt,
      correct: payload.correct,
      category: question.category,
      isCorrect,
      isTimeout
    });
  }

  /**
   * Despliega el panel de retroalimentación inmediata con explicación breve.
   */
  function showFeedback({ isCorrect, isTimeout, earnedPoints, explanation }) {
    dom.feedbackPanel.classList.remove('is-correct', 'is-wrong');
    dom.feedbackPanel.classList.add(isCorrect ? 'is-correct' : 'is-wrong');

    if (isCorrect) {
      dom.feedbackStatus.textContent = `¡Correcto! +${earnedPoints} pts`;
    } else if (isTimeout) {
      dom.feedbackStatus.textContent = '⏱ ¡Tiempo agotado! Racha reiniciada';
    } else {
      dom.feedbackStatus.textContent = 'Incorrecto · Racha reiniciada';
    }

    dom.feedbackExplanation.textContent = explanation;
    const isLast = state.currentIndex === TOTAL_QUESTIONS - 1;
    dom.nextBtn.textContent = isLast ? 'Ver resultados →' : 'Siguiente pregunta →';
    dom.feedbackPanel.hidden = false;
  }

  /**
   * Avanza a la siguiente pregunta o a la pantalla final.
   */
  function nextQuestion() {
    if (!state.isAnswered) return;

    if (state.currentIndex + 1 < TOTAL_QUESTIONS) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      renderResults();
    }
  }

  /**
   * Calcula el rango académico final según aciertos sobre 12.
   */
  function getRankData(correctCount) {
    if (correctCount >= 11) {
      return {
        badge: 'Maestro Neón Bolívar',
        title: '¡Dominio bilingüe sobresaliente!',
        subtitle: 'Tu agilidad con idioms y vocabulario académico está en nivel élite.'
      };
    }
    if (correctCount >= 8) {
      return {
        badge: 'Erudito del Arena',
        title: '¡Gran desempeño bilingüe!',
        subtitle: 'Tienes una base sólida; un par de repaso más y alcanzarás la perfección.'
      };
    }
    if (correctCount >= 5) {
      return {
        badge: 'Estratega Bilingüe',
        title: '¡Buen progreso en el Arena!',
        subtitle: 'Sigue practicando expresiones idiomáticas y términos académicos bajo presión.'
      };
    }
    return {
      badge: 'Aprendiz en Entrenamiento',
      title: '¡Primera ronda completada!',
      subtitle: 'Revisa las explicaciones abajo y vuelve a intentarlo para subir tu racha.'
    };
  }

  /**
   * Muestra la pantalla final con puntaje, métricas y repaso de la partida.
   */
  function renderResults() {
    stopTimer();
    const accuracy = Math.round((state.correctCount / TOTAL_QUESTIONS) * 100);
    const rank = getRankData(state.correctCount);

    dom.resultRankBadge.textContent = rank.badge;
    dom.resultTitle.textContent = rank.title;
    dom.resultSubtitle.textContent = rank.subtitle;
    dom.finalScore.textContent = String(state.score);
    dom.finalCorrect.textContent = `${state.correctCount} / ${TOTAL_QUESTIONS}`;
    dom.finalAccuracy.textContent = `${accuracy}%`;
    dom.finalBestStreak.textContent = `${state.bestStreak} 🔥`;

    dom.reviewList.innerHTML = '';
    state.history.forEach((item) => {
      const li = document.createElement('li');
      li.className = `review-item ${item.isCorrect ? 'is-correct' : 'is-wrong'}`;

      const info = document.createElement('div');
      const term = document.createElement('div');
      term.className = 'review-item-term';
      term.textContent = item.prompt;

      const ans = document.createElement('div');
      ans.className = 'review-item-answer';
      ans.textContent = `Respuesta: ${item.correct}`;

      info.append(term, ans);

      const badge = document.createElement('span');
      badge.className = 'review-item-badge';
      badge.textContent = item.isCorrect ? '✓ Acierto' : item.isTimeout ? '⏱ Tiempo' : '✕ Fallo';

      li.append(info, badge);
      dom.reviewList.appendChild(li);
    });

    showScreen('result');

    if (state.correctCount >= VICTORY_THRESHOLD) {
      soundEngine.playVictory();
    } else {
      soundEngine.playRoundEnd();
    }
  }

  /**
   * Atajos de teclado: 1-4 para elegir opción y Enter/Espacio para avanzar.
   */
  function handleKeydown(event) {
    if (dom.screens.quiz.hidden) return;

    if (!state.isAnswered && ['1', '2', '3', '4'].includes(event.key)) {
      const idx = Number(event.key) - 1;
      const buttons = dom.optionsGrid.querySelectorAll('.option-btn');
      if (buttons[idx]) {
        event.preventDefault();
        buttons[idx].click();
      }
      return;
    }

    if (
      state.isAnswered &&
      (event.key === 'Enter' || event.key === ' ') &&
      event.target.tagName !== 'BUTTON'
    ) {
      event.preventDefault();
      nextQuestion();
    }
  }

  // Registro de eventos iniciales
  function init() {
    updateSoundToggleUI();
    dom.soundToggleBtn.addEventListener('click', toggleSound);

    dom.modeCards.forEach((card) => {
      card.addEventListener('click', () => setMode(card.dataset.mode));
    });

    dom.startBtn.addEventListener('click', startGame);
    dom.nextBtn.addEventListener('click', nextQuestion);
    dom.restartBtn.addEventListener('click', startGame);
    dom.changeModeBtn.addEventListener('click', () => {
      stopTimer();
      showScreen('start');
    });

    document.addEventListener('keydown', handleKeydown);
  }

  init();
})();
