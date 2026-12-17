import { useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLang } from './i18n';

const SCRIPTURES = [
  {
    id: 'kural-1033',
    source_ta: 'திருக்குறள் 1033 • உழவு',
    source_en: 'Thirukkural 1033 • On Farming',
    taLine1: 'உழுதுண்டு வாழ்வாரே வாழ்வார்மற் றெல்லாம்',
    taLine2: 'தொழுதுண்டு பின்செல் பவர்.',
    translit: 'Uzhuthundu vaazhvaare vaazhvaar matrellaam / Thozhuthundu pinsel pavar.',
    meaning_ta: 'உழவு செய்து அதனால் கிடைத்ததை உண்டு வாழ்பவரே உரிமையோடு வாழ்பவர்.',
    meaning_en: 'Those who farm the earth and live by their harvest truly live in independence.',
  },
  {
    id: 'kural-1031',
    source_ta: 'திருக்குறள் 1031 • உழவு',
    source_en: 'Thirukkural 1031 • On Farming',
    taLine1: 'சுழன்றும்ஏர்ப் பின்னது உலகம் அதனால்',
    taLine2: 'உழந்தும் உழவே தலை.',
    translit: 'Suzhandrum erp pinnathu ulagam athanaal / Uzhanthum uzhave thalai.',
    meaning_ta: 'பல தொழில்கள் செய்தாலும் உலகம் ஏரின் பின்னாலேயே சுழல்கிறது.',
    meaning_en: 'However varied human pursuits may be, the world turns behind the plough.',
  },
  {
    id: 'kural-1032',
    source_ta: 'திருக்குறள் 1032 • உழவு',
    source_en: 'Thirukkural 1032 • On Farming',
    taLine1: 'உழுவார் உலகத்தார்க்கு ஆணிஅஃ தாற்றாது',
    taLine2: 'எழுவாரை எல்லாம் பொறுத்து.',
    translit: 'Uzhvaar ulagaththaarkku aani ahthaa traathu / Ezhuvaarai ellaam poruththu.',
    meaning_ta: 'பிற தொழில்களைச் செய்வோரையும் தாங்குவதால், உழவர் உலகத்திற்கு அச்சாணி ஆவர்.',
    meaning_en: 'Farmers are the linchpin of the world, sustaining all communities.',
  },
  {
    id: 'avvaiyar',
    source_ta: 'ஔவையார் பாடல் • வேளாண் வாழ்த்து',
    source_en: 'Avvaiyar • Blessing of Prosperity',
    taLine1: 'வரப்புயர நீர் உயரும்; நீர் உயர நெல் உயரும்;',
    taLine2: 'நெல் உயரக் குடி உயரும்; குடி உயரக் கோன் உயரும்.',
    translit: 'Varappuyara neer uyarum; neer uyara nel uyarum.',
    meaning_ta: 'வயலின் வரப்பு உயர்ந்தால் நீர் தேங்கி நெல் வளரும்; மக்களின் வாழ்வும் உயரும்.',
    meaning_en: 'When field bunds rise, water gathers; when paddy flourishes, communities prosper.',
  },
];

export function TempleGopuram({ className = '' }) {
  return (
    <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gopBronze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4a359" />
          <stop offset="100%" stopColor="#8c6230" />
        </linearGradient>
      </defs>
      <circle cx="72" cy="14" r="2.6" fill="#d4a359" />
      <circle cx="90" cy="9" r="3" fill="#d4a359" />
      <circle cx="108" cy="14" r="2.6" fill="#d4a359" />
      <rect x="70.8" y="16" width="2.4" height="10" fill="url(#gopBronze)" />
      <rect x="88.8" y="11" width="2.4" height="15" fill="url(#gopBronze)" />
      <rect x="106.8" y="16" width="2.4" height="10" fill="url(#gopBronze)" />
      <path d="M58,36 Q90,15 122,36 Z" fill="none" stroke="url(#gopBronze)" strokeWidth="2" />
      <polygon points="48,54 56,36 124,36 132,54" fill="rgba(212,163,89,0.12)" stroke="url(#gopBronze)" strokeWidth="1.5" />
      <polygon points="38,74 46,54 134,54 142,74" fill="rgba(212,163,89,0.12)" stroke="url(#gopBronze)" strokeWidth="1.5" />
      <polygon points="28,96 36,74 144,74 152,96" fill="rgba(212,163,89,0.14)" stroke="url(#gopBronze)" strokeWidth="1.5" />
      <rect x="20" y="96" width="140" height="36" rx="2" fill="rgba(212,163,89,0.16)" stroke="url(#gopBronze)" strokeWidth="1.5" />
      <path d="M74,132 V106 Q90,94 106,106 V132 Z" fill="none" stroke="url(#gopBronze)" strokeWidth="1.6" />
      <line x1="40" y1="98" x2="40" y2="130" stroke="#d4a359" strokeWidth="1.5" opacity="0.6" />
      <line x1="56" y1="98" x2="56" y2="130" stroke="#d4a359" strokeWidth="1.5" opacity="0.6" />
      <line x1="124" y1="98" x2="124" y2="130" stroke="#d4a359" strokeWidth="1.5" opacity="0.6" />
      <line x1="140" y1="98" x2="140" y2="130" stroke="#d4a359" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}

export function Kuthuvilakku({ className = '' }) {
  return (
    <svg viewBox="0 0 48 64" className={className} aria-hidden="true">
      <path d="M24,7 Q29,15 24,21 Q19,15 24,7 Z" fill="#fff7dc" />
      <path d="M13,23 Q24,28 35,23 L31,28 H17 Z" fill="#fde6b6" />
      <rect x="22" y="28" width="4" height="23" rx="2" fill="#fde6b6" />
      <path d="M12,55 Q24,48 36,55 Z" fill="#fde6b6" />
      <rect x="10" y="55" width="28" height="3.5" rx="1.5" fill="#f7d58b" />
    </svg>
  );
}

export function KolamDivider() {
  return (
    <div className="kolam-divider" aria-hidden="true">
      <span className="kolam-line" />
      <svg viewBox="0 0 36 18" className="kolam-knot">
        <path d="M3,9 Q10.5,2 18,9 T33,9 Q25.5,16 18,9 T3,9 Z" fill="none" stroke="#c8a876" strokeWidth="1.3" />
        <circle cx="18" cy="9" r="1.8" fill="#8e5a2b" />
      </svg>
      <span className="kolam-line" />
    </div>
  );
}

export default function Kural({ compact = false }) {
  const { lang, t } = useLang();
  const [idx, setIdx] = useState(0);
  const v = SCRIPTURES[idx];
  const step = (d) => setIdx((old) => (old + d + SCRIPTURES.length) % SCRIPTURES.length);

  return (
    <section className={`scripture-shell ${compact ? 'compact' : ''}`} aria-label={t('scriptureLabel')}>
      <div className="scripture-card">
        <img src="/dancer.svg" alt="" className="statue statue-left" />
        <div className="scripture-body">
          <div className="scripture-meta">
            <span className="scripture-badge">
              <BookOpen size={13} />
              <span>{lang === 'ta' ? v.source_ta : v.source_en}</span>
            </span>
            <div className="scripture-nav">
              <button type="button" onClick={() => step(-1)} aria-label={t('prevVerse')}>
                <ChevronLeft size={14} />
              </button>
              <span>
                {idx + 1}/{SCRIPTURES.length}
              </span>
              <button type="button" onClick={() => step(1)} aria-label={t('nextVerse')}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <blockquote className="scripture-quote">
            <p className="tamil-verse" lang="ta">
              {v.taLine1} {v.taLine2}
            </p>
            {lang === 'en' && <p className="verse-translit">{v.translit}</p>}
            <p className="verse-meaning">{lang === 'ta' ? v.meaning_ta : v.meaning_en}</p>
          </blockquote>
        </div>
        <img src="/dancer.svg" alt="" className="statue statue-right" />
      </div>
    </section>
  );
}
