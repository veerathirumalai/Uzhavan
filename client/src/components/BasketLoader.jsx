import { useLang } from '../i18n';

const POP_PRODUCE = [
  { src: '/produce/tomato.jpg', alt: 'Tomato', delay: '0s', tx: '-104px', ty: '-128px', rot: '-16deg' },
  { src: '/produce/carrot.jpg', alt: 'Carrot', delay: '0.2s', tx: '96px', ty: '-136px', rot: '16deg' },
  { src: '/produce/brinjal.jpg', alt: 'Brinjal', delay: '0.4s', tx: '-52px', ty: '-154px', rot: '-10deg' },
  { src: '/produce/mango.jpg', alt: 'Mango', delay: '0.6s', tx: '48px', ty: '-150px', rot: '12deg' },
  { src: '/produce/small-onion.jpg', alt: 'Shallots', delay: '0.8s', tx: '-124px', ty: '-92px', rot: '-20deg' },
  { src: '/produce/drumstick-greens.jpg', alt: 'Greens', delay: '1.0s', tx: '120px', ty: '-94px', rot: '18deg' },
  { src: '/produce/banana.jpg', alt: 'Banana', delay: '1.2s', tx: '-10px', ty: '-162px', rot: '8deg' },
  { src: '/produce/coconut.jpg', alt: 'Coconut', delay: '1.4s', tx: '74px', ty: '-116px', rot: '-12deg' },
];

export default function BasketLoader({ visible }) {
  const { lang } = useLang();
  if (!visible) return null;

  return (
    <div className="basket-loader-backdrop" role="status" aria-live="polite">
      <div className="basket-stage">
        <div className="basket-glow" aria-hidden="true" />

        {/* Real Produce Photos Popping from Basket */}
        <div className="popping-veggies" aria-hidden="true">
          {POP_PRODUCE.map((item) => (
            <div
              key={item.alt}
              className="pop-veg-thumb"
              style={{
                '--tx': item.tx,
                '--ty': item.ty,
                '--rot': item.rot,
                animationDelay: item.delay,
              }}
            >
              <img src={item.src} alt="" />
            </div>
          ))}
        </div>

        {/* Minimalist Woven Cane Harvest Basket */}
        <div className="basket-wrap" aria-hidden="true">
          <svg viewBox="0 0 220 145" className="basket-svg">
            <defs>
              <linearGradient id="caneRim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9c6632" />
                <stop offset="50%" stopColor="#c48a47" />
                <stop offset="100%" stopColor="#855224" />
              </linearGradient>
              <linearGradient id="caneBody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d49b56" />
                <stop offset="100%" stopColor="#8c5828" />
              </linearGradient>
            </defs>

            <path
              d="M48,54 C48,12 172,12 172,54"
              fill="none"
              stroke="#78481d"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <ellipse cx="110" cy="56" rx="82" ry="15" fill="#3a210c" />
            <path
              d="M28,56 L47,126 C50,136 170,136 173,126 L192,56 Z"
              fill="url(#caneBody)"
              stroke="#6b3e17"
              strokeWidth="2.5"
            />
            <path d="M36,78 Q110,90 184,78" fill="none" stroke="#f7e3c4" strokeWidth="2" opacity="0.45" />
            <path d="M42,102 Q110,114 178,102" fill="none" stroke="#f7e3c4" strokeWidth="2" opacity="0.45" />
            <line x1="74" y1="64" x2="82" y2="130" stroke="#6b3e17" strokeWidth="2.5" opacity="0.38" />
            <line x1="110" y1="66" x2="110" y2="132" stroke="#6b3e17" strokeWidth="2.5" opacity="0.38" />
            <line x1="146" y1="64" x2="138" y2="130" stroke="#6b3e17" strokeWidth="2.5" opacity="0.38" />
            <rect x="22" y="48" width="176" height="15" rx="7.5" fill="url(#caneRim)" stroke="#6b3e17" strokeWidth="2" />
          </svg>
        </div>

        <div className="basket-caption">
          <img src="/logo.jpg" alt="" className="loader-logo-img" />
          <h2>{lang === 'ta' ? 'உழவன் நேரடிச் சந்தை' : 'Uzhavan Fresh Market'}</h2>
          <p>{lang === 'ta' ? 'விவசாயிகளின் புதிய விளைபொருட்கள் ஏற்றப்படுகின்றன...' : 'Loading fresh farm produce from local growers...'}</p>
          <div className="basket-progress">
            <span className="basket-progress-bar" />
          </div>
        </div>
      </div>
    </div>
  );
}
