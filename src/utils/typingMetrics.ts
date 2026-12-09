import { ExerciseTemplate, KeyStat, SpeedPoint, UserProgress } from '../types/typing';

export interface AchievementProgress {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
}

export function buildDailyChallengeExercise(
  exercises: ExerciseTemplate[],
  date = new Date()
): ExerciseTemplate {
  if (exercises.length === 0) {
    throw new Error('Impossible de créer un défi quotidien sans exercice.');
  }

  const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  );
  const exercise = exercises[dayNumber % exercises.length];

  return {
    ...exercise,
    id: `daily-challenge-${dateKey}`,
    title: `Défi du jour · ${exercise.title}`,
    subtitle: `Un exercice quotidien · ${exercise.subtitle}`,
    description: `Défi quotidien : ${exercise.description}`,
  };
}

export function getAchievementProgress(progress: UserProgress): AchievementProgress[] {
  const completedLessons = Object.entries(progress.completedExercises).filter(
    ([id, exercise]) => !id.startsWith('daily-challenge-') && exercise.stars > 0
  ).length;
  const bestWpm = Math.max(0, ...progress.history.map((result) => result.wpm));
  const totalChallenges = progress.dailyChallengeDates?.length ?? 0;

  return [
    {
      id: 'first-session',
      title: 'Premier pas',
      description: 'Terminer votre première séance',
      current: Math.min(progress.history.length, 1),
      target: 1,
    },
    {
      id: 'ten-lessons',
      title: 'Parcours engagé',
      description: 'Valider 10 modules du parcours',
      current: Math.min(completedLessons, 10),
      target: 10,
    },
    {
      id: 'speed-50',
      title: 'Vitesse éclair',
      description: 'Atteindre 50 MPM sur une séance',
      current: Math.min(bestWpm, 50),
      target: 50,
    },
    {
      id: 'perfect-accuracy',
      title: 'Sans faute',
      description: 'Obtenir 100 % de précision',
      current: progress.history.some((result) => result.accuracy >= 100) ? 1 : 0,
      target: 1,
    },
    {
      id: 'five-day-streak',
      title: 'Régularité',
      description: 'Pratiquer 5 jours de suite',
      current: Math.min(progress.bestStreakDays ?? progress.streakDays, 5),
      target: 5,
    },
    {
      id: 'seven-daily-challenges',
      title: 'Défi relevé',
      description: 'Terminer 7 défis quotidiens',
      current: Math.min(totalChallenges, 7),
      target: 7,
    },
    {
      id: 'practice-hour',
      title: 'Une heure de pratique',
      description: 'Cumuler 60 minutes de frappe',
      current: Math.min(Math.floor(progress.totalPracticeSeconds / 60), 60),
      target: 60,
    },
  ];
}

export function calculateWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs < 1000 || correctChars <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(correctChars / 5 / minutes);
}

export function calculateCpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs < 1000 || correctChars <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(correctChars / minutes);
}

export function calculateAccuracy(correctCount: number, totalAttempts: number): number {
  if (totalAttempts <= 0) return 100;
  const pct = (correctCount / totalAttempts) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
}

/**
 * Monkeytype-style consistency score (0-100%) based on coefficient of variation of per-second raw WPM.
 */
export function calculateConsistency(timeline: SpeedPoint[]): number {
  if (timeline.length < 2) return 100;
  const values = timeline.map((p) => p.rawWpm).filter((v) => v > 0);
  if (values.length < 2) return 100;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean <= 0) return 100;
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const cov = stdDev / mean;
  const consistency = Math.max(0, Math.min(100, (1 - cov) * 100));
  return Math.round(consistency * 10) / 10;
}

export interface QuickTestConfig {
  mode: 'time' | 'words';
  value: number; // seconds or word count
  includePunctuation: boolean;
  includeNumbers: boolean;
}

export function buildQuickPracticeExercise(config: QuickTestConfig): ExerciseTemplate {
  const pool = [...FRENCH_WORD_BANK];
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const targetWordCount = config.mode === 'words' ? config.value : Math.max(60, config.value * 2);
  const words: string[] = [];
  const punctMarks = [',', '.', ';', '!', '?'];

  for (let i = 0; i < targetWordCount; i++) {
    let w = pool[i % pool.length];
    if (config.includeNumbers && i > 0 && i % 7 === 0) {
      words.push(String(10 + ((i * 37) % 890)));
    }
    if (config.includePunctuation) {
      if (i === 0 || (words.length > 0 && /[.!?]$/.test(words[words.length - 1]))) {
        w = w.charAt(0).toUpperCase() + w.slice(1);
      }
      if (i > 0 && i % 6 === 0 && i < targetWordCount - 1) {
        w += punctMarks[(i / 6) % punctMarks.length];
      }
    }
    words.push(w);
  }

  if (config.includePunctuation && words.length > 0 && !/[.!?]$/.test(words[words.length - 1])) {
    words[words.length - 1] += '.';
  }

  const label =
    config.mode === 'time' ? `Sprint libre ${config.value}s` : `Série libre ${config.value} mots`;

  return {
    id: `quick-${config.mode}-${config.value}`,
    level: 5,
    order: 98,
    category: 'vitesse',
    title: label,
    subtitle: 'Entraînement rapide façon studio (mots français aléatoires)',
    description:
      config.mode === 'time'
        ? `Tapez un maximum de mots français en ${config.value} secondes tout en gardant un rythme régulier.`
        : `Complétez cette série de ${config.value} mots le plus régulièrement possible.`,
    targetWpm: 45,
    minAccuracy: 93,
    estimatedMinutes: 1,
    durationSeconds: config.mode === 'time' ? config.value : undefined,
    text: words.join(' '),
    tips: [
      'Activez le Lièvre (Pacemaker) dans la barre d’outils pour viser votre vitesse cible en direct.',
    ],
  };
}

export function evaluateStars(
  wpm: number,
  accuracy: number,
  targetWpm: number,
  minAccuracy: number
): { stars: 0 | 1 | 2 | 3; passed: boolean } {
  if (accuracy < minAccuracy) {
    return { stars: 0, passed: false };
  }
  if (wpm >= Math.round(targetWpm * 1.2) && accuracy >= 97) {
    return { stars: 3, passed: true };
  }
  if (wpm >= targetWpm && accuracy >= Math.max(minAccuracy, 94)) {
    return { stars: 2, passed: true };
  }
  return { stars: 1, passed: true };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function getKeyErrorRate(stat: KeyStat): number {
  if (!stat || stat.attempts === 0) return 0;
  return stat.errors / stat.attempts;
}

export function getKeyAvgTimeMs(stat: KeyStat): number {
  if (!stat || stat.attempts === 0) return 0;
  return Math.round(stat.totalTimeMs / stat.attempts);
}

const FRENCH_WORD_BANK = [
  'analyse', 'accord', 'atelier', 'avenir', 'balance', 'banque', 'bureau',
  'cahier', 'calcul', 'caractere', 'centre', 'chacun', 'clavier', 'client',
  'code', 'colonne', 'compte', 'conseil', 'contrat', 'courrier', 'critere',
  'dactylo', 'demande', 'depart', 'dossier', 'double', 'ecran', 'efficace',
  'emploi', 'energie', 'equipe', 'erreur', 'espace', 'etape', 'exemple',
  'facture', 'fichier', 'flamme', 'fluide', 'format', 'france', 'frappe',
  'gestion', 'global', 'groupe', 'guide', 'habile', 'heure', 'histoire',
  'horizon', 'humain', 'image', 'impact', 'index', 'indice', 'infos',
  'instant', 'journal', 'justice', 'kilo', 'kilometre', 'langage', 'lecture',
  'lettre', 'ligne', 'limite', 'logique', 'lumiere', 'machine', 'maitrise',
  'marge', 'marque', 'matin', 'memoire', 'message', 'methode', 'minute',
  'modele', 'module', 'moment', 'monde', 'moteur', 'moyen', 'niveau',
  'nombre', 'normal', 'note', 'nouveau', 'objectif', 'oeuvre', 'office',
  'option', 'ordre', 'outil', 'page', 'papier', 'parcours', 'parole',
  'partie', 'pause', 'pensee', 'periode', 'phrase', 'pilote', 'place',
  'plan', 'plume', 'point', 'police', 'poste', 'pouce', 'pratique',
  'precis', 'premier', 'presse', 'preuve', 'principe', 'profil', 'projet',
  'propre', 'public', 'qualite', 'quart', 'question', 'quitter', 'rapide',
  'rapport', 'rayon', 'regle', 'remise', 'reponse', 'reseau', 'resultat',
  'retour', 'reussir', 'rythme', 'saisie', 'salon', 'savoir', 'seance',
  'second', 'secteur', 'semaine', 'sens', 'service', 'signal', 'simple',
  'solide', 'solution', 'sommet', 'source', 'stade', 'statut', 'style',
  'succes', 'sujet', 'support', 'surface', 'symbole', 'systeme', 'table',
  'tache', 'talent', 'temps', 'texte', 'theme', 'titre', 'touche', 'trace',
  'trait', 'travail', 'trouver', 'unite', 'usage', 'usine', 'valeur',
  'valide', 'vitesse', 'voix', 'volume', 'voyage', 'wagon', 'widget',
  'xenon', 'xylophone', 'yacht', 'yeux', 'zebre', 'zero', 'zone', 'zoom',
];

export function getWeakestKeys(keyMastery: Record<string, KeyStat>, limit = 5): string[] {
  const entries = Object.entries(keyMastery)
    .filter(([char, stat]) => /^[a-zàâäéèêëîïôöùûüç]$/i.test(char) && stat.attempts >= 3)
    .map(([char, stat]) => {
      const errorRate = getKeyErrorRate(stat);
      const avgMs = getKeyAvgTimeMs(stat);
      // Composite weakness score: error rate weighted heavily + slowness
      const score = errorRate * 100 + Math.min(avgMs / 40, 25);
      return { char: char.toLowerCase(), score, errorRate };
    })
    .sort((a, b) => b.score - a.score);

  const unique: string[] = [];
  for (const item of entries) {
    if (!unique.includes(item.char)) {
      unique.push(item.char);
    }
    if (unique.length >= limit) break;
  }
  return unique;
}

export function buildAdaptiveExercise(keyMastery: Record<string, KeyStat>): ExerciseTemplate {
  const weakKeys = getWeakestKeys(keyMastery, 5);
  const targets = weakKeys.length > 0 ? weakKeys : ['q', 'z', 'x', 'k', 'w'];

  const drillTokens: string[] = [];
  for (const ch of targets) {
    drillTokens.push(`${ch}${ch}${ch}`, `${ch}a${ch}`, `${ch}e${ch}`);
  }

  const matchingWords = FRENCH_WORD_BANK.filter((word) =>
    targets.some((t) => word.includes(t))
  ).slice(0, 18);

  const fallbackWords = FRENCH_WORD_BANK.slice(0, 12);
  const selectedWords = matchingWords.length >= 10 ? matchingWords : [...matchingWords, ...fallbackWords].slice(0, 18);

  const promptText = `${drillTokens.slice(0, 9).join(' ')} ${selectedWords.join(' ')}`;

  return {
    id: 'adaptive-weak-keys',
    level: 5,
    order: 99,
    category: 'adaptatif',
    title: 'Entraînement ciblé : touches faibles',
    subtitle: `Focus sur : ${targets.map((c) => c.toUpperCase()).join(' · ')}`,
    description:
      weakKeys.length > 0
        ? `Exercice généré automatiquement à partir de vos statistiques réelles pour consolider les touches ${targets.map((c) => `« ${c.toUpperCase()} »`).join(', ')}.`
        : 'Aucune touche faible détectée pour le moment — voici un exercice de consolidation sur les lettres rares (Q, Z, X, K, W).',
    focusKeys: targets,
    targetWpm: 35,
    minAccuracy: 92,
    estimatedMinutes: 2,
    text: promptText,
    tips: [
      'Ralentissez volontairement de 15 % sur vos touches difficiles pour ancrer le bon geste.',
      'Revenez toujours sur la rangée de repos après chaque extension.',
    ],
  };
}
