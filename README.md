# Innov-dactylo · DactyloPro

Application de dactylographie en français avec identité Innov bleue et orange,
animation de marque, entraînement à cadence guidée, parcours progressif, défis quotidiens,
statistiques, succès, objectifs personnalisables et rappels locaux.

## Développement

```bash
npm install
npm run dev
```

## Vérification

```bash
npm test
npm run build
```

## Déploiement sur Vercel

Importer le dépôt GitHub dans Vercel. Vercel détecte Vite automatiquement; la commande de
build est `npm run build` et le dossier de sortie est `dist`.

La progression et les préférences sont conservées dans le stockage local du navigateur. Les
rappels utilisent les notifications du navigateur et fonctionnent tant que le site reste ouvert.
