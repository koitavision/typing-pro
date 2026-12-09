import { ExerciseTemplate, KeyboardLayoutId } from '../types/typing';

export const CATEGORY_LABELS: Record<ExerciseTemplate['category'], string> = {
  fondamentaux: 'Rangée de repos',
  alphabet: 'Alphabet A–Z',
  'accents-ponctuation': 'Accents & Chiffres',
  'modeles-pro': 'Modèles pratiques',
  code: 'Mode Code',
  vitesse: 'Test Chrono',
  adaptatif: 'Ciblage adaptatif',
};

export const LEVEL_TITLES: Record<number, { title: string; subtitle: string }> = {
  1: {
    title: 'Palier 1 · La rangée de repos',
    subtitle: 'Ancrer les doigts sur F et J et automatiser la posture sans regarder le clavier',
  },
  2: {
    title: 'Palier 2 · La rangée supérieure',
    subtitle: 'Étendre les doigts vers le haut pour débloquer les premières voyelles et mots courants',
  },
  3: {
    title: 'Palier 3 · La rangée inférieure & A–Z',
    subtitle: 'Compléter tout l’alphabet latin de A à Z et fluidifier les enchaînements',
  },
  4: {
    title: 'Palier 4 · Majuscules, Accents & Chiffres',
    subtitle: 'Maîtriser la touche Maj opposée, les caractères accentués et la ponctuation',
  },
  5: {
    title: 'Palier 5 · Modèles d’exercices pratiques',
    subtitle: 'Appliquer votre vitesse sur des cas concrets : e-mails, rédaction, données, code et chrono',
  },
};

export const CURRICULUM_EXERCISES: ExerciseTemplate[] = [
  // NIVEAU 1
  {
    id: 'l1-home-index',
    level: 1,
    order: 1,
    category: 'fondamentaux',
    title: 'Repères tactiles : F, J, D et K',
    subtitle: 'Index et majeurs sur la rangée de repos',
    description:
      'Posez vos index sur les ergots physiques des touches F et J, et vos majeurs sur D et K. Gardez les poignets souples et ne regardez pas vos mains.',
    focusKeys: ['f', 'j', 'd', 'k'],
    targetWpm: 20,
    minAccuracy: 94,
    estimatedMinutes: 1,
    text: 'fff jjj fjf jfj ddd kkk dkd kdk fjdk kjdf ffjj ddkk fdjk jkfd fjdk dkf jdfk kdfj',
    tips: [
      'Sentez les petits repères en relief sur F et J sous vos deux index.',
      'Utilisez le pouce droit (ou gauche) exclusivement pour la barre espace.',
    ],
  },
  {
    id: 'l1-home-outer',
    level: 1,
    order: 2,
    category: 'fondamentaux',
    title: 'Annulaires et auriculaires',
    subtitle: 'S, L et touches latérales de repos',
    description:
      'Mobilisez les doigts externes souvent plus faibles : annulaires sur S et L, puis auriculaires sur Q/M (AZERTY) ou A/; (QWERTY).',
    focusKeys: ['s', 'l', 'q', 'm'],
    targetWpm: 22,
    minAccuracy: 93,
    estimatedMinutes: 2,
    text: {
      azerty: 'sss lll sls lsl qqq mmm qmq mqm qsdf jklm mlkj fdsq sqml lmqs qsdf jklm slqm',
      qwerty: 'sss lll sls lsl aaa ;;; a;a ;a; asdf jkl; ;lkj fdsa sad ask fall lass lad flask',
    },
    tips: [
      'Évitez de décoller l’index lorsque vous appuyez avec l’auriculaire.',
      'Sur clavier AZERTY, la rangée de repos regroupe des consonnes : privilégiez la régularité du tempo.',
    ],
  },
  {
    id: 'l1-home-full',
    level: 1,
    order: 3,
    category: 'fondamentaux',
    title: 'Rangée de repos complète (+ G et H)',
    subtitle: 'Extension horizontale des deux index',
    description:
      'Les index glissent vers le centre pour atteindre G et H, puis reviennent aussitôt sur F et J.',
    focusKeys: ['g', 'h', 'f', 'j'],
    targetWpm: 25,
    minAccuracy: 94,
    estimatedMinutes: 2,
    text: {
      azerty: 'fgf jhj fgh jhg gfh hgf qsdfg hjklm mlkjh gfdsq dg hk sf jl qm ghfg jhkl fgjh',
      qwerty: 'fgf jhj fgh jhg gash half glad flag hall dash lash shall flash glass jag had',
    },
    tips: [
      'Seul l’index bouge vers G ou H ; le reste de la main reste immobile au-dessus des touches.',
    ],
  },

  // NIVEAU 2
  {
    id: 'l2-top-index',
    level: 2,
    order: 4,
    category: 'alphabet',
    title: 'Premières voyelles : E, I, R, T, Y, U',
    subtitle: 'Débloquer les premiers vrais mots français',
    description:
      'Montez vers la rangée supérieure avec les index (R, T, Y, U) et les majeurs (E, I). Vous pouvez désormais taper des mots complets !',
    focusKeys: ['e', 'i', 'r', 't', 'y', 'u'],
    targetWpm: 26,
    minAccuracy: 93,
    estimatedMinutes: 2,
    text: 'rue rire lire dire fruit huile fleur utile juste titre futur guide rythme tuteur je tu il elle',
    tips: [
      'Après avoir frappé E ou R, redescendez naturellement vers D ou F.',
      'Lisez le mot entier plutôt que lettre par lettre pour gagner en fluidité.',
    ],
  },
  {
    id: 'l2-top-outer',
    level: 2,
    order: 5,
    category: 'alphabet',
    title: 'Rangée supérieure complète (A, Z, O, P / Q, W, O, P)',
    subtitle: 'Maîtriser les voyelles O et A et les consonnes P, Z, W',
    description:
      'Travaillez les quatre extrémités supérieures pour compléter les deux premières rangées alphabétiques.',
    focusKeys: ['a', 'z', 'o', 'p'],
    targetWpm: 28,
    minAccuracy: 93,
    estimatedMinutes: 2,
    text: {
      azerty: 'porte route opale plume azote poete opera zeste quart palais atome etape photo repas soleil',
      qwerty: 'porte route opale plume quota power opera water quart palais atome etape photo repas soleil',
    },
    tips: [
      'L’auriculaire droit gère la lettre P : gardez votre poignet droit aligné.',
    ],
  },
  {
    id: 'l2-top-synthesis',
    level: 2,
    order: 6,
    category: 'alphabet',
    title: 'Synthèse des rangées repos & supérieure',
    subtitle: 'Phrases fluides sur 20 touches maîtrisées',
    description:
      'Enchaînez des phrases rythmées qui sollicitent l’aller-retour constant entre la rangée de repos et la rangée supérieure.',
    focusKeys: ['a', 'e', 'i', 'o', 'u', 'r', 's', 't'],
    targetWpm: 30,
    minAccuracy: 94,
    estimatedMinutes: 2,
    text: 'le jour se leve sur la route et le pilote regarde le phare juste pres du port la porte reste ouverte pour tous les amis',
    tips: [
      'Maintenez un rythme métronomique régulier : la vitesse vient de la constance.',
    ],
  },

  // NIVEAU 3
  {
    id: 'l3-bottom-index',
    level: 3,
    order: 7,
    category: 'alphabet',
    title: 'Index inférieurs : V, B et N',
    subtitle: 'Extensions vers le bas avec les index',
    description:
      'Descendez les index vers V, B (gauche) et N (droit) sans tordre les poignets.',
    focusKeys: ['v', 'b', 'n'],
    targetWpm: 30,
    minAccuracy: 93,
    estimatedMinutes: 2,
    text: 'vive bien neuf navire table brave banque niveau bilan bonne nouvelle voisin avenir travail bureau',
    tips: [
      'Attention à ne pas confondre B (index gauche) et N (index droit).',
    ],
  },
  {
    id: 'l3-bottom-outer',
    level: 3,
    order: 8,
    category: 'alphabet',
    title: 'Rangée inférieure : C, X, W et M',
    subtitle: 'Finaliser la couverture de toutes les lettres',
    description:
      'Intégrez les lettres C, X, W et consolidez le bas du clavier avec des mots courants et précis.',
    focusKeys: ['c', 'x', 'w', 'm'],
    targetWpm: 32,
    minAccuracy: 93,
    estimatedMinutes: 2,
    text: 'croix choix exact texte wagon boxe voix clair merci succes examen maxime cycle action nuance',
    tips: [
      'Sur AZERTY, W se frappe avec l’auriculaire gauche et X avec l’annulaire gauche.',
    ],
  },
  {
    id: 'l3-alphabet-az',
    level: 3,
    order: 9,
    category: 'alphabet',
    title: 'L’Alphabet complet de A à Z',
    subtitle: 'Pangrammes français et vérification globale',
    description:
      'Chaque lettre de A à Z apparaît dans cet exercice de synthèse pour valider votre cartographie mentale complète du clavier.',
    focusKeys: ['k', 'q', 'w', 'x', 'y', 'z'],
    targetWpm: 35,
    minAccuracy: 94,
    estimatedMinutes: 3,
    text: 'portez ce vieux whisky au juge blond qui fume sur son kayak pres du fjord et du wagon de quartz aux reflets azur et onyx',
    tips: [
      'Cet exercice mobilise les 26 lettres de l’alphabet : vérifiez votre régularité sur K, W, X, Y et Z.',
    ],
  },
  {
    id: 'l3-bigrams-fr',
    level: 3,
    order: 10,
    category: 'alphabet',
    title: 'Bigrammes & terminaisons françaises',
    subtitle: 'Fluidifier les séquences qu, ch, tion, ment et ent',
    description:
      'Travaillez les combinaisons de lettres les plus fréquentes de la langue française pour passer à une frappe par blocs syllabiques.',
    focusKeys: ['q', 'u', 'c', 'h', 't', 'i', 'o', 'n'],
    targetWpm: 38,
    minAccuracy: 94,
    estimatedMinutes: 2,
    text: 'quelques questions simples changent vraiment la situation pendant que les clients cherchent une solution rapide et clairement efficace',
    tips: [
      'Anticipez mentalement les groupes « tion », « ment » et « qu » comme un seul mouvement fluide.',
    ],
  },

  // NIVEAU 4
  {
    id: 'l4-capitals',
    level: 4,
    order: 11,
    category: 'accents-ponctuation',
    title: 'Majuscules et touche Shift opposée',
    subtitle: 'Toujours utiliser la main opposée pour Maj',
    description:
      'Pour taper une majuscule de la main droite, pressez Maj gauche ; pour une majuscule de la main gauche, pressez Maj droite.',
    focusKeys: ['A', 'P', 'M', 'L', 'B', 'J'],
    targetWpm: 32,
    minAccuracy: 93,
    estimatedMinutes: 2,
    text: 'Paris Lyon Marseille Bordeaux Nantes Toulouse Lille Nice Rennes Strasbourg Dijon Tours Annecy Metz Brest.',
    tips: [
      'Règle d’or : ne pressez jamais Maj et la lettre avec la même main.',
    ],
  },
  {
    id: 'l4-accents',
    level: 4,
    order: 12,
    category: 'accents-ponctuation',
    title: 'Accents français (é, è, ê, à, ç, ù, ô)',
    subtitle: 'Maîtriser l’orthographe française à pleine vitesse',
    description:
      'Entraînez-vous aux accents directs (é, è, à, ç, ù) et aux accents circonflexes (^ puis voyelle) dans des phrases naturelles.',
    focusKeys: ['é', 'è', 'ê', 'à', 'ç', 'ù', 'ô'],
    targetWpm: 32,
    minAccuracy: 93,
    estimatedMinutes: 3,
    text: 'À l’école, l’élève répète déjà sa leçon près de la fenêtre où souffle un vent léger. Le garçon reçoit un reçu très clair dès l’aube.',
    tips: [
      'Sur AZERTY, é, è, ç, à et ù sont directement accessibles sans Maj.',
      'Pour ê, ô ou î, tapez d’abord la touche ^ puis relâchez avant de presser la voyelle.',
    ],
  },
  {
    id: 'l4-numbers-punct',
    level: 4,
    order: 13,
    category: 'accents-ponctuation',
    title: 'Chiffres et ponctuation professionnelle',
    subtitle: 'Virgules, points, parenthèses et rangée numérique',
    description:
      'Travaillez la précision sur les chiffres, pourcentages, parenthèses et signes de ponctuation courants.',
    focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    targetWpm: 28,
    minAccuracy: 92,
    estimatedMinutes: 3,
    text: 'Réf. 2026-08 : 45 dossiers validés sur 50 (soit 90 %), pour un montant de 1 280 € avant le 19/12 ! Confirmez-vous l’envoi ?',
    tips: [
      'Sur AZERTY, utilisez Maj pour obtenir les chiffres 0 à 9 sur la rangée supérieure.',
    ],
  },

  // NIVEAU 5 : MODÈLES PRATIQUES
  {
    id: 'l5-template-email',
    level: 5,
    order: 14,
    category: 'modeles-pro',
    title: 'Modèle pro : E-mail & Compte rendu',
    subtitle: 'Correspondance professionnelle structurée',
    description:
      'Un modèle d’e-mail professionnel réaliste combinant formules de politesse, accents, majuscules et ponctuation soignée.',
    targetWpm: 40,
    minAccuracy: 94,
    estimatedMinutes: 3,
    text: 'Bonjour Madame Martin, suite à notre échange de ce matin, je vous confirme la validation du calendrier pour le projet Alpha. Vous trouverez les prochaines étapes dès demain à 9h30. Bien cordialement, Claire.',
    tips: [
      'Anticipez les virgules et les majuscules après chaque point pour éviter les coupures de rythme.',
    ],
  },
  {
    id: 'l5-template-editorial',
    level: 5,
    order: 15,
    category: 'modeles-pro',
    title: 'Modèle pro : Rédaction & Synthèse',
    subtitle: 'Texte éditorial fluide et vocabulaire riche',
    description:
      'Travaillez votre endurance et votre régularité sur un paragraphe d’article consacré à l’efficacité et à la posture.',
    targetWpm: 45,
    minAccuracy: 95,
    estimatedMinutes: 3,
    text: 'La maîtrise du clavier transforme la saisie en un geste réflexe. Lorsque les dix doigts retrouvent leurs repères sans hésitation, l’esprit se libère totalement pour se concentrer sur le sens, la nuance et la clarté du propos.',
    tips: [
      'Gardez les yeux fixés sur le texte à l’écran, jamais sur les touches.',
    ],
  },
  {
    id: 'l5-template-data',
    level: 5,
    order: 16,
    category: 'modeles-pro',
    title: 'Modèle pro : Facturation & Saisie de données',
    subtitle: 'Codes, montants, dates et références',
    description:
      'Idéal pour la gestion administrative, comptable ou logistique : alternez rapidement lettres, tirets, chiffres et symboles.',
    targetWpm: 32,
    minAccuracy: 95,
    estimatedMinutes: 3,
    text: 'CMD-4082 | Client : Atelier Nord | Date : 14/05/2026 | Qte : 12 | Total HT : 840,50 EUR | Statut : Payé (100 %).',
    tips: [
      'Prenez le temps sur les symboles rares comme | ou / afin de conserver une précision supérieure à 95 %.',
    ],
  },
  {
    id: 'l5-template-code',
    level: 5,
    order: 17,
    category: 'code',
    title: 'Modèle Développeur : Syntaxe TypeScript',
    subtitle: 'Accolades, flèches, parenthèses et camelCase',
    description:
      'Entraînez-vous sur les symboles essentiels du développement logiciel moderne : (), {}, [], =>, ===, : et ;.',
    targetWpm: 35,
    minAccuracy: 93,
    estimatedMinutes: 3,
    text: 'const calcWpm = (chars: number, ms: number): number => { if (ms < 1000) return 0; return Math.round((chars / 5) / (ms / 60000)); };',
    tips: [
      'Sur AZERTY, utilisez AltGr avec 4, 5, 6, ° et + pour saisir { [ | ] }.',
    ],
  },
  {
    id: 'l5-speed-30s',
    level: 5,
    order: 18,
    category: 'vitesse',
    title: 'Sprint Chrono (30 secondes)',
    subtitle: 'Défi rapide de réflexes et d’accélération',
    description:
      'Trente secondes intenses sur des mots dynamiques pour tester votre vitesse maximale sans perdre le contrôle.',
    targetWpm: 50,
    minAccuracy: 94,
    estimatedMinutes: 1,
    durationSeconds: 30,
    text: 'rapide fluide precis rythme clavier ecran doigt geste simple clair net efficace projet equipe bureau matin travail succes methode vitesse cadence souple parfait tempo',
    tips: [
      'Respirez et enchaînez les mots courts sans marquer de pause entre deux espaces.',
    ],
  },
  {
    id: 'l5-speed-1min',
    level: 5,
    order: 19,
    category: 'vitesse',
    title: 'Test de vitesse Chrono (60 secondes)',
    subtitle: 'Mesurez votre MPM officiel et votre régularité',
    description:
      'Épreuve chronométrée de 60 secondes sur un texte continu. Tapez le plus rapidement possible tout en maintenant une excellente précision.',
    targetWpm: 50,
    minAccuracy: 94,
    estimatedMinutes: 1,
    durationSeconds: 60,
    text: 'Chaque matin dans un atelier lumineux, les équipes préparent les dossiers importants avant l’ouverture. La qualité du travail dépend autant de la méthode que de l’attention portée aux détails. En pratiquant quelques minutes par jour avec régularité, la vitesse progresse naturellement sans effort excessif. Gardez les épaules détendues, respirez calmement et enchaînez les mots avec souplesse jusqu’à la dernière seconde.',
    tips: [
      'Visez 95 % de précision plutôt que la vitesse brute : corriger une erreur coûte plus cher que ralentir légèrement.',
    ],
  },
];

export function resolveExerciseText(exercise: ExerciseTemplate, layout: KeyboardLayoutId): string {
  if (typeof exercise.text === 'string') {
    return exercise.text;
  }
  return exercise.text[layout];
}
