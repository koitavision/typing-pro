import React from 'react';
import { Award, CheckCircle2, Hand, Keyboard, Sparkles } from 'lucide-react';
import { FINGER_COLORS } from '../data/keyboardLayouts';
import { KeyboardLayoutId } from '../types/typing';

interface PostureGuideViewProps {
  layout: KeyboardLayoutId;
  onStartFirstLesson: () => void;
}

const SPEED_TIERS = [
  {
    level: 'Débutant',
    range: '15 – 25 MPM',
    desc: 'Vous mémorisez l’emplacement de chaque lettre sans regarder le clavier.',
  },
  {
    level: 'Intermédiaire',
    range: '30 – 45 MPM',
    desc: 'Vous tapez des mots courants d’un seul bloc avec plus de 93 % de précision.',
  },
  {
    level: 'Professionnel',
    range: '50 – 75 MPM',
    desc: 'Votre saisie suit le rythme de la pensée ; accents, chiffres et majuscules deviennent réflexes.',
  },
  {
    level: 'Expert',
    range: '80+ MPM',
    desc: 'Maîtrise avancée des enchaînements complexes et des symboles techniques à très haute précision.',
  },
];

export const PostureGuideView: React.FC<PostureGuideViewProps> = ({
  layout,
  onStartFirstLesson,
}) => {
  const homeKeys = layout === 'azerty' ? 'Q S D F · J K L M' : 'A S D F · J K L ;';

  return (
    <div className="guide-view view-enter">
      <div className="guide-hero">
        <div>
          <span className="badge badge-accent">Méthode DactyloPro</span>
          <h1>Les 4 règles d’or pour apprendre à saisir de A à Z</h1>
          <p>
            La dactylographie professionnelle repose sur la mémoire musculaire, jamais sur la vitesse
            brute au départ. Appliquez ces principes dès la première séance.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onStartFirstLesson}>
          Commencer le Palier 1 →
        </button>
      </div>

      <div className="guide-cards">
        <article className="panel-card guide-card">
          <div className="guide-icon">
            <Hand size={20} />
          </div>
          <h3>1. La rangée de repos ({homeKeys})</h3>
          <p>
            Vos deux index reposent en permanence sur les repères en relief <strong>F</strong> et{' '}
            <strong>J</strong>. Après chaque frappe vers une autre rangée, le doigt revient aussitôt
            à sa position d’origine.
          </p>
        </article>

        <article className="panel-card guide-card">
          <div className="guide-icon">
            <Keyboard size={20} />
          </div>
          <h3>2. Ne regardez jamais le clavier</h3>
          <p>
            Regarder vos touches casse la mémorisation spatiale. Utilisez plutôt le clavier virtuel à
            l’écran en bas de la zone de frappe pour situer une lettre inconnue.
          </p>
        </article>

        <article className="panel-card guide-card">
          <div className="guide-icon">
            <Sparkles size={20} />
          </div>
          <h3>3. Règle de la touche Maj opposée</h3>
          <p>
            Pour une majuscule tapée par la main droite, maintenez{' '}
            <strong>Maj gauche</strong> avec l’auriculaire gauche. Inversement, utilisez{' '}
            <strong>Maj droite</strong> pour les lettres de la main gauche.
          </p>
        </article>

        <article className="panel-card guide-card">
          <div className="guide-icon">
            <CheckCircle2 size={20} />
          </div>
          <h3>4. La précision avant la vitesse</h3>
          <p>
            Une erreur interrompt le rythme et oblige à corriger. Visez systématiquement{' '}
            <strong>94 % à 97 % de précision</strong> : la vitesse grimpera mécaniquement.
          </p>
        </article>
      </div>

      <section className="panel-card">
        <div className="panel-header-row">
          <div>
            <h2>Répartition des 10 doigts</h2>
            <p className="panel-sub">
              Chaque colonne de touches correspond à un doigt dédié pour minimiser les déplacements.
            </p>
          </div>
        </div>

        <div className="finger-map-grid">
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['left-pinky'] }} />
            <div>
              <strong>Auriculaire gauche</strong>
              <span>{layout === 'azerty' ? 'A, Q, W, <, Maj G, Tab' : 'Q, A, Z, Shift G, Tab'}</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['left-ring'] }} />
            <div>
              <strong>Annulaire gauche</strong>
              <span>{layout === 'azerty' ? 'Z, S, X, é (2)' : 'W, S, X, 2'}</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['left-middle'] }} />
            <div>
              <strong>Majeur gauche</strong>
              <span>E, D, C, {layout === 'azerty' ? '" (3)' : '3'}</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['left-index'] }} />
            <div>
              <strong>Index gauche</strong>
              <span>R, T, F (repère), G, V, B</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS.thumb }} />
            <div>
              <strong>Pouces</strong>
              <span>Barre d’espace (et AltGr sur AZERTY)</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['right-index'] }} />
            <div>
              <strong>Index droit</strong>
              <span>Y, U, H, J (repère), N, {layout === 'azerty' ? ',' : 'M'}</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['right-middle'] }} />
            <div>
              <strong>Majeur droit</strong>
              <span>I, K, {layout === 'azerty' ? '; .' : ', <'}</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['right-ring'] }} />
            <div>
              <strong>Annulaire droit</strong>
              <span>O, L, {layout === 'azerty' ? ': /' : '. >'}</span>
            </div>
          </div>
          <div className="finger-map-item">
            <span className="finger-dot" style={{ backgroundColor: FINGER_COLORS['right-pinky'] }} />
            <div>
              <strong>Auriculaire droit</strong>
              <span>{layout === 'azerty' ? 'P, M, ù, !, Entrée, ⌫' : 'P, ;, /, Entrée, ⌫'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-header-row">
          <div className="modal-title-inline">
            <Award size={18} />
            <h2>Repères de vitesse (Mots Par Minute)</h2>
          </div>
        </div>
        <div className="speed-tiers-grid">
          {SPEED_TIERS.map((tier) => (
            <div key={tier.level} className="speed-tier-card">
              <span className="tier-range">{tier.range}</span>
              <h4>{tier.level}</h4>
              <p>{tier.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
