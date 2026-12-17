/* eslint-disable react-refresh/only-export-components */
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronDown, LogOut, MapPin, Sprout, User } from 'lucide-react';
import { useLang, LangToggle, ThemeToggle } from './i18n';
import Kural from './Culture';

export const API = 'http://localhost:5000';
export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('agritamil_currentUser'));
  } catch {
    return null;
  }
};

// [Tamil, English, imagePath, categoryKey, dbCategoryValue]
export const ITEMS = [
  ['தக்காளி', 'Tomato', '/produce/tomato.jpg', 'veg', 'காய்கறிகள்'],
  ['சின்ன வெங்காயம்', 'Small Onion', '/produce/small-onion.jpg', 'veg', 'காய்கறிகள்'],
  ['கத்தரிக்காய்', 'Brinjal', '/produce/brinjal.jpg', 'veg', 'காய்கறிகள்'],
  ['கேரட்', 'Carrot', '/produce/carrot.jpg', 'veg', 'காய்கறிகள்'],
  ['உருளைக்கிழங்கு', 'Potato', '/produce/potato.jpg', 'veg', 'காய்கறிகள்'],
  ['பச்சை மிளகாய்', 'Green Chilli', '/produce/green-chilli.jpg', 'veg', 'காய்கறிகள்'],
  ['வெண்டைக்காய்', 'Okra (Ladies Finger)', '/produce/okra.jpg', 'veg', 'காய்கறிகள்'],
  ['பீன்ஸ்', 'Green Beans', '/produce/beans.jpg', 'veg', 'காய்கறிகள்'],
  ['பீட்ரூட்', 'Beetroot', '/produce/beetroot.jpg', 'veg', 'காய்கறிகள்'],
  ['முட்டைகோஸ்', 'Cabbage', '/produce/cabbage.jpg', 'veg', 'காய்கறிகள்'],
  ['காலிஃபிளவர்', 'Cauliflower', '/produce/cauliflower.jpg', 'veg', 'காய்கறிகள்'],
  ['முள்ளங்கி', 'Radish', '/produce/radish.jpg', 'veg', 'காய்கறிகள்'],
  ['பூசணிக்காய்', 'Pumpkin', '/produce/pumpkin.jpg', 'veg', 'காய்கறிகள்'],
  ['வாழைப்பழம்', 'Banana', '/produce/banana.jpg', 'fruit', 'பழங்கள்'],
  ['மாம்பழம்', 'Mango', '/produce/mango.jpg', 'fruit', 'பழங்கள்'],
  ['தர்பூசணி', 'Watermelon', '/produce/watermelon.jpg', 'fruit', 'பழங்கள்'],
  ['தேங்காய்', 'Coconut', '/produce/coconut.jpg', 'fruit', 'பழங்கள்'],
  ['கொய்யா', 'Guava', '/produce/guava.jpg', 'fruit', 'பழங்கள்'],
  ['பப்பாளி', 'Papaya', '/produce/papaya.jpg', 'fruit', 'பழங்கள்'],
  ['மாதுளை', 'Pomegranate', '/produce/pomegranate.jpg', 'fruit', 'பழங்கள்'],
  ['முருங்கைக்கீரை', 'Drumstick Greens', '/produce/drumstick-greens.jpg', 'greens', 'கீரை & மூலிகை'],
  ['பாலக்கீரை', 'Spinach (Keerai)', '/produce/spinach.jpg', 'greens', 'கீரை & மூலிகை'],
  ['மல்லி & கறிவேப்பிலை', 'Coriander & Curry Leaf', '/produce/coriander-curry.jpg', 'greens', 'கீரை & மூலிகை'],
  ['பொன்னி அரிசி', 'Ponni Rice', '/produce/ponni-rice.jpg', 'grain', 'தானியம் & சிறுதானியம்'],
  ['ராகி / கேழ்வரகு', 'Finger Millet (Ragi)', '/produce/ragi.jpg', 'grain', 'தானியம் & சிறுதானியம்'],
];

const KEYWORD_IMAGES = [
  [['தக்காளி', 'tomato'], '/produce/tomato.jpg'],
  [['வெங்காயம்', 'onion', 'shallot'], '/produce/small-onion.jpg'],
  [['கத்தரி', 'brinjal', 'eggplant', 'aubergine'], '/produce/brinjal.jpg'],
  [['கேரட்', 'காரட்', 'carrot'], '/produce/carrot.jpg'],
  [['உருளை', 'potato'], '/produce/potato.jpg'],
  [['மிளகாய்', 'chilli', 'chili', 'pepper'], '/produce/green-chilli.jpg'],
  [['வெண்டை', 'okra', 'ladies finger', 'ladyfinger', 'bhindi'], '/produce/okra.jpg'],
  [['பீன்ஸ்', 'bean'], '/produce/beans.jpg'],
  [['பீட்ரூட்', 'beet'], '/produce/beetroot.jpg'],
  [['முட்டைகோஸ்', 'கோஸ்', 'cabbage'], '/produce/cabbage.jpg'],
  [['காலிஃபிளவர்', 'cauliflower'], '/produce/cauliflower.jpg'],
  [['முள்ளங்கி', 'radish'], '/produce/radish.jpg'],
  [['பூசணி', 'pumpkin'], '/produce/pumpkin.jpg'],
  [['வாழை', 'banana', 'plantain'], '/produce/banana.jpg'],
  [['மாம்பழ', 'மாங்காய்', 'mango'], '/produce/mango.jpg'],
  [['தர்பூசணி', 'watermelon'], '/produce/watermelon.jpg'],
  [['தேங்காய்', 'coconut'], '/produce/coconut.jpg'],
  [['கொய்யா', 'guava'], '/produce/guava.jpg'],
  [['பப்பாளி', 'papaya'], '/produce/papaya.jpg'],
  [['மாதுளை', 'pomegranate'], '/produce/pomegranate.jpg'],
  [['முருங்கை', 'moringa', 'drumstick'], '/produce/drumstick-greens.jpg'],
  [['கீரை', 'spinach', 'palak', 'greens'], '/produce/spinach.jpg'],
  [['மல்லி', 'கொத்தமல்லி', 'கறிவேப்பிலை', 'coriander', 'curry leaf', 'curry leaves', 'cilantro'], '/produce/coriander-curry.jpg'],
  [['அரிசி', 'நெல்', 'rice', 'ponni'], '/produce/ponni-rice.jpg'],
  [['ராகி', 'கேழ்வரகு', 'சிறுதானிய', 'கம்பு', 'தினை', 'ragi', 'millet'], '/produce/ragi.jpg'],
];

export const CATEGORIES = [
  { key: 'all', db: null },
  { key: 'veg', db: 'காய்கறிகள்' },
  { key: 'fruit', db: 'பழங்கள்' },
  { key: 'greens', db: 'கீரை & மூலிகை' },
  { key: 'grain', db: 'தானியம் & சிறுதானியம்' },
];

const findItem = (pOrName) => {
  const candidates =
    typeof pOrName === 'object' && pOrName !== null
      ? [pOrName.name_tamil, pOrName.name_en].filter(Boolean)
      : [pOrName].filter(Boolean);

  for (const raw of candidates) {
    const norm = String(raw).trim().toLowerCase();
    const exact = ITEMS.find((i) => i[0].toLowerCase() === norm || i[1].toLowerCase() === norm);
    if (exact) return exact;
  }
  for (const raw of candidates) {
    const norm = String(raw).trim().toLowerCase();
    const partial = ITEMS.find((i) => norm.includes(i[0].toLowerCase()) || norm.includes(i[1].toLowerCase()));
    if (partial) return partial;
  }
  return null;
};

export const catOf = (p) => {
  const raw = String(p?.category || '').trim().toLowerCase();
  if (raw.includes('பழ') || raw.includes('fruit')) return 'fruit';
  if (raw.includes('கீரை') || raw.includes('மூலிகை') || raw.includes('green') || raw.includes('herb')) return 'greens';
  if (raw.includes('தானிய') || raw.includes('grain') || raw.includes('millet')) return 'grain';
  return 'veg';
};

export const itemName = (pOrName, lang) => {
  if (typeof pOrName === 'object' && pOrName !== null) {
    const match = findItem(pOrName);
    if (match) return match[lang === 'ta' ? 0 : 1];
    return lang === 'en' && pOrName.name_en ? pOrName.name_en : pOrName.name_tamil;
  }
  return findItem(pOrName)?.[lang === 'ta' ? 0 : 1] || pOrName;
};

export const imageFor = (p) => {
  if (p?.image) return p.image;
  const match = findItem(p);
  if (match) return match[2];

  const hay = `${p?.name_tamil || ''} ${p?.name_en || ''}`.toLowerCase();
  for (const [keywords, imgPath] of KEYWORD_IMAGES) {
    if (keywords.some((kw) => hay.includes(kw))) {
      return imgPath;
    }
  }

  const c = catOf(p || {});
  if (c === 'fruit') return '/produce/mango.jpg';
  if (c === 'greens') return '/produce/spinach.jpg';
  if (c === 'grain') return '/produce/ponni-rice.jpg';
  return '/produce/mixed-veg.jpg';
};

export const priceOf = (p) => Math.round(p.price_per_kg * (100 - (p.discount_percent || 0))) / 100;

export const harvestLabel = (dateValue, lang, t) => {
  const raw = dateValue || Date.now();
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return '';

  const today = new Date();
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startHarvest = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  const diffDays = Math.round((startToday - startHarvest) / 86400000);

  if (diffDays === 0) return t('harvestToday');
  if (diffDays === 1) return t('harvestYesterday');
  if (diffDays > 1 && diffDays <= 7) return `${diffDays} ${t('harvestDaysAgo')}`;

  return dt.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export function Header({ user, onHubClick, showKural = true, children }) {
  const { t } = useLang();
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem('agritamil_currentUser');
    navigate('/');
  };

  return (
    <>
      <header className="swiggy-nav">
        <div className="swiggy-nav-inner">
          <div className="swiggy-nav-left">
            <img src="/logo.jpg" alt={t('app')} className="brand-logo-img" />
            <div className="swiggy-brand-meta">
              <span className="swiggy-brand-name">{t('app')}</span>
              <span className="swiggy-brand-sub">{t('heritageTag')}</span>
            </div>

            {onHubClick ? (
              <button type="button" className="swiggy-loc-trigger" onClick={onHubClick}>
                <MapPin size={15} className="loc-pin-orange" />
                <span className="loc-place">{user.village}</span>
                <span className="loc-code">{user.hubNumber}</span>
                <ChevronDown size={15} className="loc-chevron" />
              </button>
            ) : (
              <div className="swiggy-loc-trigger static">
                <Sprout size={15} className="loc-pin-orange" />
                <span className="loc-place">{user.name}</span>
                <span className="loc-code">{user.hubNumber}</span>
              </div>
            )}
          </div>

          <div className="swiggy-nav-right">
            {children}
            <ThemeToggle />
            <LangToggle />
            <button type="button" className="swiggy-logout-btn" onClick={logout} title={t('logout')}>
              <LogOut size={15} />
              <span className="hide-xs">{t('logout')}</span>
            </button>
          </div>
        </div>
        <div className="heritage-hairline" aria-hidden="true" />
      </header>
      {showKural && <Kural compact />}
    </>
  );
}

export function ProductCard({ p, children, onFarmer, badge, action }) {
  const { lang, t } = useLang();
  const off = p.discount_percent || 0;
  const title = itemName(p, lang);
  const harvested = harvestLabel(p.harvest_date || p.createdAt, lang, t);

  return (
    <article className="swiggy-card">
      <div className="swiggy-card-media">
        <img src={imageFor(p)} alt={title} loading="lazy" />
        {off > 0 && (
          <span className="swiggy-offer-pill">
            {off}% {t('off')}
          </span>
        )}
        {badge}
      </div>

      <div className="swiggy-card-body">
        <div className="swiggy-card-top">
          <h3>{title}</h3>
          <span className="swiggy-veg-dot" aria-hidden="true">
            <span />
          </span>
        </div>

        <div className="swiggy-meta-row">
          <div className="swiggy-stock-harvest-row">
            <span className="swiggy-stock-tag">
              {p.stock_kg} {t('kg')} {t('inStock')}
            </span>
            {harvested && (
              <span className="harvest-pill">
                <Calendar size={11} />
                <span>
                  {t('harvestedOn')}: {harvested}
                </span>
              </span>
            )}
          </div>
          {onFarmer && p.farmer_name && (
            <button type="button" className="swiggy-farmer-btn" onClick={() => onFarmer(p.farmer_id)}>
              <User size={12} />
              <span>
                {p.farmer_name} • {p.village}
              </span>
            </button>
          )}
        </div>

        <div className="swiggy-price-action">
          <div className="swiggy-price-stack">
            <span className="swiggy-price-now">
              ₹{priceOf(p)}
              <small>/{t('kg')}</small>
            </span>
            {off > 0 && <s className="swiggy-price-was">₹{p.price_per_kg}</s>}
          </div>
          {action && <div className="swiggy-action-slot">{action}</div>}
        </div>

        {children && <div className="swiggy-card-extra">{children}</div>}
      </div>
    </article>
  );
}
