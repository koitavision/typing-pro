import React, { useState } from 'react';
import { FileEdit, Play, X } from 'lucide-react';
import { ExerciseTemplate } from '../types/typing';

interface CustomExerciseModalProps {
  onClose: () => void;
  onStartCustom: (exercise: ExerciseTemplate) => void;
}

const PRESET_SNIPPETS: { label: string; title: string; text: string }[] = [
  {
    label: 'Compte rendu de réunion',
    title: 'Modèle : Compte rendu rapide',
    text: 'Objet : Synthèse du point hebdomadaire. Les trois priorités validées ce matin concernent la refonte de l’accueil client, la livraison du lot 2 vendredi à 16h00 et l’audit qualité prévu la semaine prochaine.',
  },
  {
    label: 'Texte littéraire français',
    title: 'Modèle : Prose littéraire',
    text: 'Au lever du jour, une brume légère flottait encore au-dessus des toits d’ardoise. Dans l’atelier silencieux, les touches répondaient avec une cadence régulière, presque musicale.',
  },
  {
    label: 'Requête SQL & JSON',
    title: 'Modèle : SQL & Données structurées',
    text: 'SELECT id, nom, email FROM utilisateurs WHERE actif = true ORDER BY date_creation DESC LIMIT 25;',
  },
];

export const CustomExerciseModal: React.FC<CustomExerciseModalProps> = ({
  onClose,
  onStartCustom,
}) => {
  const [title, setTitle] = useState('Mon exercice personnalisé');
  const [text, setText] = useState(PRESET_SNIPPETS[0].text);
  const [targetWpm, setTargetWpm] = useState(40);

  const cleanedText = text.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
  const isValid = cleanedText.length >= 15;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const customExercise: ExerciseTemplate = {
      id: `custom-${Date.now()}`,
      level: 5,
      order: 100,
      category: 'modeles-pro',
      title: title.trim() || 'Exercice personnalisé',
      subtitle: 'Modèle importé par l’utilisateur',
      description: 'Texte personnalisé pour pratiquer votre vitesse et précision sur vos propres contenus.',
      targetWpm,
      minAccuracy: 92,
      estimatedMinutes: Math.max(1, Math.round(cleanedText.length / 200)),
      text: cleanedText,
      tips: ['Gardez une cadence stable sur l’ensemble de votre texte personnalisé.'],
    };

    onStartCustom(customExercise);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="custom-modal-title">
      <div className="modal-card modal-compact">
        <div className="modal-top-bar">
          <div className="modal-title-inline">
            <FileEdit size={18} />
            <h2 id="custom-modal-title">Créer un modèle d’exercice personnalisé</h2>
          </div>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>

        <div className="preset-chips">
          <span className="preset-label">Exemples rapides :</span>
          {PRESET_SNIPPETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="filter-pill"
              onClick={() => {
                setTitle(preset.title);
                setText(preset.text);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="custom-form">
          <div className="form-row-2">
            <label className="form-field">
              <span>Titre du modèle</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={70}
              />
            </label>
            <label className="form-field">
              <span>Objectif (MPM)</span>
              <input
                type="number"
                min={10}
                max={140}
                value={targetWpm}
                onChange={(e) => setTargetWpm(Number(e.target.value) || 35)}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Texte à saisir (minimum 15 caractères)</span>
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Collez ici un e-mail, un paragraphe, du code ou des chiffres..."
            />
          </label>

          <div className="form-footer">
            <span className="char-counter">{cleanedText.length} caractères</span>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="btn btn-primary" disabled={!isValid}>
                <Play size={15} fill="currentColor" />
                Lancer l’exercice
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
