import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Smartphone, Sprout, ShoppingBasket } from 'lucide-react';
import { useLang, LangToggle, ThemeToggle } from '../i18n';
import { API } from '../shared';
import Kural, { KolamDivider } from '../Culture';

const FALLBACK_TOWNS = [
  'Chennai', 'Tambaram', 'Chengalpattu', 'Kanchipuram',
  'Madurai', 'Melur', 'Thirumangalam',
  'Pollachi', 'Coimbatore', 'Erode', 'Dindigul', 'Palani',
  'Tiruchirappalli', 'Thanjavur', 'Salem', 'Tirunelveli', 'Vellore', 'Kanyakumari',
];

export default function Auth() {
  const { lang, t } = useLang();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // login | otp | register
  const [msg, setMsg] = useState(null); // [key, extra, tone]
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({
    role: 'consumer',
    name: '',
    age: '',
    gender: '',
    village: '',
    phone: '',
    otp: '',
  });

  useEffect(() => {
    fetch(`${API}/api/hubs`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => Array.isArray(list) && setHubs(list))
      .catch(() => {});
  }, []);

  const bind = (k) => ({
    value: f[k],
    onChange: (e) => setF({ ...f, [k]: e.target.value }),
    required: true,
  });

  const go = (m) => {
    setMode(m);
    setMsg(null);
  };

  // Live preview of which hub code will be assigned from entered town/village
  const matchedHub = useMemo(() => {
    const v = f.village.trim().toLowerCase();
    if (!v || !hubs.length) return null;
    return (
      hubs.find((h) => h.code.toLowerCase() === v) ||
      hubs.find((h) => h.places.some((p) => v.includes(p))) ||
      null
    );
  }, [f.village, hubs]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      if (mode === 'register') {
        const body = {
          role: f.role,
          name: f.name,
          age: Number(f.age),
          gender: f.gender,
          village: f.village,
          phone: f.phone,
        };
        const { data } = await axios.post(`${API}/register`, body);
        setMode('login');
        setMsg(['registered', data.hubNumber, 'success']);
      } else if (mode === 'login') {
        await axios.post(`${API}/send-otp`, { phone: f.phone });
        go('otp');
      } else {
        const { data } = await axios.post(`${API}/verify-otp`, { phone: f.phone, otp: f.otp });
        localStorage.setItem('agritamil_currentUser', JSON.stringify(data));
        sessionStorage.setItem('uzhavan_show_welcome', '1');
        navigate(`/${data.role}-dashboard`);
      }
    } catch (err) {
      const s = err.response?.status;
      const key =
        s === 422 ? 'noHub' : s === 409 ? 'exists' : s === 404 ? 'notFound' : s === 400 && mode === 'otp' ? 'badOtp' : 'error';
      setMsg([key, null, 'error']);
    } finally {
      setLoading(false);
    }
  };

  const townOptions = useMemo(() => {
    if (!hubs.length) return FALLBACK_TOWNS;
    const seen = new Set();
    const out = [];
    hubs.forEach((h) => {
      h.places.slice(0, 3).forEach((p) => {
        const label = p.replace(/\b\w/g, (c) => c.toUpperCase());
        if (!seen.has(label)) {
          seen.add(label);
          out.push(label);
        }
      });
    });
    return out;
  }, [hubs]);

  return (
    <main className="auth-shell">
      <div className="thoranam" aria-hidden="true" />
      <div className="auth-layout">
        {/* Left: Tamil Heritage & Temple Showcase */}
        <section className="auth-heritage">
          <div className="heritage-top">
            <span className="heritage-pill">{t('heritageTag')}</span>
            <img src="/logo.jpg" alt={t('app')} className="auth-logo-img" />
            <h1>{t('app')}</h1>
            <p className="heritage-sub">{t('tagline')}</p>
          </div>

          <Kural />

          <div className="heritage-pillars">
            <div className="pillar">
              <Sprout size={20} />
              <div>
                <strong>{t('c1')}</strong>
                <span>{t('farmerSub')}</span>
              </div>
            </div>
            <div className="pillar">
              <ShieldCheck size={20} />
              <div>
                <strong>{t('c2')}</strong>
                <span>{t('b2')}</span>
              </div>
            </div>
            <div className="pillar">
              <MapPin size={20} />
              <div>
                <strong>{t('c3')}</strong>
                <span>{t('hubPolicyDesc')}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Clean Login / Register Card */}
        <section className="auth-card">
          <div className="auth-card-head">
            <div>
              <h2>{mode === 'register' ? t('register') : t('login')}</h2>
              <p className="muted">{t('tagline')}</p>
            </div>
            <div className="auth-controls-row">
              <ThemeToggle />
              <LangToggle />
            </div>
          </div>

          <KolamDivider />

          <div className="segmented-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode !== 'register'}
              className={mode !== 'register' ? 'on' : ''}
              onClick={() => go('login')}
            >
              {t('login')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'on' : ''}
              onClick={() => go('register')}
            >
              {t('register')}
            </button>
          </div>

          {msg && (
            <div className={`alert-banner ${msg[2] === 'success' ? 'success' : 'warn'}`} role="status">
              <CheckCircle2 size={18} />
              <span>
                {t(msg[0])} {msg[1] && <b className="hub-inline">{msg[1]}</b>}
              </span>
            </div>
          )}

          <form onSubmit={submit} className="auth-form">
            {mode === 'register' && (
              <>
                <div className="role-grid">
                  <button
                    type="button"
                    aria-pressed={f.role === 'farmer'}
                    className={`role-card ${f.role === 'farmer' ? 'on' : ''}`}
                    onClick={() => setF({ ...f, role: 'farmer' })}
                  >
                    <Sprout size={22} />
                    <strong>{t('farmer')}</strong>
                    <small>{t('farmerSub')}</small>
                  </button>
                  <button
                    type="button"
                    aria-pressed={f.role === 'consumer'}
                    className={`role-card ${f.role === 'consumer' ? 'on' : ''}`}
                    onClick={() => setF({ ...f, role: 'consumer' })}
                  >
                    <ShoppingBasket size={22} />
                    <strong>{t('consumer')}</strong>
                    <small>{t('consumerSub')}</small>
                  </button>
                </div>

                <label>
                  <span>{t('name')}</span>
                  <input {...bind('name')} placeholder={lang === 'ta' ? 'எ.கா: முருகன்' : 'e.g. Murugan'} />
                </label>

                <div className="form-two">
                  <label>
                    <span>{t('age')}</span>
                    <input type="number" min="1" max="120" {...bind('age')} />
                  </label>
                  <label>
                    <span>{t('gender')}</span>
                    <select {...bind('gender')}>
                      <option value="" disabled>
                        —
                      </option>
                      {['male', 'female', 'other'].map((g) => (
                        <option key={g} value={g}>
                          {t(g)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label>
                  <span>{t('village')}</span>
                  <input
                    list="tn-towns"
                    {...bind('village')}
                    placeholder={t('villageHint')}
                  />
                  <datalist id="tn-towns">
                    {townOptions.map((v) => (
                      <option key={v} value={v} />
                    ))}
                  </datalist>
                </label>

                {f.village.trim() && (
                  <div className={`hub-preview ${matchedHub ? 'valid' : 'invalid'}`}>
                    <MapPin size={16} />
                    {matchedHub ? (
                      <div>
                        <strong>
                          {t('assignedHub')}: {matchedHub.code}
                        </strong>
                        <span>
                          {lang === 'ta' ? matchedHub.name_ta : matchedHub.name_en} •{' '}
                          {t('hubCovered')}: {matchedHub.nearby_codes.join(', ')}
                        </span>
                      </div>
                    ) : (
                      <span>{t('hubNotCovered')}</span>
                    )}
                  </div>
                )}
              </>
            )}

            {mode !== 'otp' && (
              <label>
                <span>{t('phone')}</span>
                <div className="input-icon">
                  <Smartphone size={17} />
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    placeholder="9876543210"
                    {...bind('phone')}
                  />
                </div>
              </label>
            )}

            {mode === 'otp' && (
              <label>
                <span>
                  {t('otp')} ({f.phone})
                </span>
                <input inputMode="numeric" autoFocus placeholder="1234" {...bind('otp')} />
                <small className="field-hint">{t('otpHint')}</small>
              </label>
            )}

            <button type="submit" className="btn-primary btn-lg" disabled={loading}>
              <span>{t(mode === 'register' ? 'register' : mode === 'otp' ? 'login' : 'sendOtp')}</span>
              <ArrowRight size={18} />
            </button>

            {mode === 'otp' && (
              <button type="button" className="btn-link" onClick={() => go('login')}>
                {t('back')}
              </button>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
