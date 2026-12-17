import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  Copy,
  Info,
  MapPin,
  MessageCircle,
  Minus,
  Percent,
  Phone,
  PhoneCall,
  Plus,
  Search,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import { useLang } from '../i18n';
import {
  API,
  CATEGORIES,
  getUser,
  Header,
  ProductCard,
  ITEMS,
  catOf,
  itemName,
  imageFor,
  priceOf,
} from '../shared';
import { TempleGopuram } from '../Culture';
import BasketLoader from './BasketLoader';
import WelcomeModal from './WelcomeModal';

export default function ConsumerDashboard() {
  const { lang, t } = useLang();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = getUser();
  const cartKey = `uzhavan_cart_${user?.id}`;
  const railRef = useRef(null);

  const [tab, setTab] = useState(() => (searchParams.get('tab') === 'orders' ? 'orders' : 'market'));
  const [products, setProducts] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [dataReady, setDataReady] = useState(() => !user?.id);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => sessionStorage.getItem('uzhavan_show_welcome') === '1');
  const [allHubs, setAllHubs] = useState([]);
  const [hubMeta, setHubMeta] = useState(null);
  const [hubFilter, setHubFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(cartKey)) || {};
    } catch {
      return {};
    }
  });
  const [sheet, setSheet] = useState(null); // 'cart' | 'hubs' | farmer object
  const [copiedPhone, setCopiedPhone] = useState('');
  const [note, setNote] = useState('');
  const [map, setMap] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setMinSplashDone(true), 1450);
    return () => clearTimeout(timer);
  }, []);

  const fetchMarket = useCallback(() => {
    if (!user?.id) return;
    Promise.all([
      fetch(`${API}/api/products?hub=${encodeURIComponent(user?.hubNumber || '')}`).then((r) =>
        r.ok ? r.json() : Promise.reject(r)
      ),
      fetch(`${API}/api/orders/customer/${user.id}`).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([prodList, orderList]) => {
        setProducts(Array.isArray(prodList) ? prodList : []);
        setMyOrders(Array.isArray(orderList) ? orderList : []);
      })
      .catch(() => setNote('error'))
      .finally(() => setDataReady(true));
  }, [user?.id, user?.hubNumber]);

  useEffect(() => {
    fetchMarket();
  }, [fetchMarket]);

  useEffect(() => {
    if (!user?.hubNumber) return;
    fetch(`${API}/api/hubs`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!Array.isArray(list)) return;
        setAllHubs(list);
        setHubMeta(list.find((h) => h.code === user.hubNumber) || null);
      })
      .catch(() => {});
  }, [user?.hubNumber]);

  useEffect(() => {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  }, [cartKey, cart]);

  const nearbyHubDetails = useMemo(() => {
    if (!hubMeta || !allHubs.length) return [];
    return hubMeta.nearby_codes
      .map((code) => allHubs.find((h) => h.code === code))
      .filter(Boolean);
  }, [hubMeta, allHubs]);

  const distantSampleHubs = useMemo(() => {
    if (!hubMeta || !allHubs.length) return [];
    return allHubs.filter((h) => !hubMeta.nearby_codes.includes(h.code)).slice(0, 5);
  }, [hubMeta, allHubs]);

  if (user?.role !== 'consumer') return <Navigate to="/" />;

  const showBasketLoader = !dataReady || !minSplashDone;

  const dismissWelcome = () => {
    sessionStorage.removeItem('uzhavan_show_welcome');
    setShowWelcome(false);
  };

  const switchTab = (nextTab) => {
    setTab(nextTab);
    if (nextTab === 'orders') {
      setSearchParams({ tab: 'orders' });
    } else {
      setSearchParams({});
    }
  };

  const scrollRail = (dir) => {
    railRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const change = (p, step) =>
    setCart((old) => {
      const next = { ...old };
      const qty = Math.min(p.stock_kg, (next[p.product_id]?.qty || 0) + step);
      if (qty > 0) next[p.product_id] = { p, qty };
      else delete next[p.product_id];
      return next;
    });

  const lines = Object.values(cart).map((l) => ({
    ...l,
    p: products.find((p) => p.product_id === l.p.product_id) || l.p,
  }));
  const totalQty = lines.reduce((sum, l) => sum + l.qty, 0);
  const total = lines.reduce((sum, l) => sum + priceOf(l.p) * l.qty, 0);

  const openFarmer = (id) =>
    fetch(`${API}/api/farmers/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => {
        setCopiedPhone('');
        setSheet(data);
      })
      .catch(() => setNote('error'));

  const copyPhone = (phone) => {
    navigator.clipboard?.writeText(phone).catch(() => {});
    setCopiedPhone(phone);
    setTimeout(() => setCopiedPhone(''), 2000);
  };

  const locate = () => {
    const fail = () => setNote('noLoc');
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) =>
        setMap(`https://www.openstreetmap.org/?mlat=${c.latitude}&mlon=${c.longitude}#map=15/${c.latitude}/${c.longitude}`),
      fail
    );
  };

  const proceedToRazorpay = () => {
    setSheet(null);
    navigate('/payment');
  };

  const swiggyAddControl = (p) =>
    cart[p.product_id] ? (
      <div className="swiggy-stepper">
        <button type="button" aria-label="-" onClick={() => change(p, -1)}>
          <Minus size={14} />
        </button>
        <b>{cart[p.product_id].qty}</b>
        <button type="button" aria-label="+" onClick={() => change(p, 1)}>
          <Plus size={14} />
        </button>
      </div>
    ) : (
      <button type="button" className="swiggy-add-btn" onClick={() => change(p, 1)}>
        {t('addBtn')}
      </button>
    );

  const q = query.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchHub = hubFilter === 'all' ? true : p.hub_code === hubFilter;
    const matchCat = cat === 'all' || catOf(p) === cat || p.name_tamil === cat;
    const searchable = `${itemName(p, 'ta')} ${itemName(p, 'en')} ${p.farmer_name || ''} ${p.village || ''} ${p.hub_code || ''}`.toLowerCase();
    return matchHub && matchCat && searchable.includes(q);
  });

  const shown = [...filtered].sort((a, b) => {
    if (sortBy === 'price_asc') return priceOf(a) - priceOf(b);
    if (sortBy === 'price_desc') return priceOf(b) - priceOf(a);
    if (sortBy === 'discount') return (b.discount_percent || 0) - (a.discount_percent || 0);
    return 0;
  });

  const offers = shown.filter((p) => (p.discount_percent || 0) > 0);

  const statusLabel = (s) =>
    s === 'Completed' ? t('statusCompleted') : s === 'Ready at Hub' ? t('statusReady') : t('statusConfirmed');

  const renderGrid = (list) => (
    <div className="swiggy-grid">
      {list.map((p) => {
        const isOwn = p.hub_code === user.hubNumber;
        const isNearby = Boolean(p.is_nearby_hub);
        return (
          <ProductCard
            key={p.product_id}
            p={p}
            onFarmer={openFarmer}
            action={swiggyAddControl(p)}
            badge={
              <span className={`hub-badge ${isOwn ? 'own' : isNearby ? 'near' : 'all-hub'}`}>
                <MapPin size={11} />
                {p.hub_code || 'TN'}
                {!isOwn && p.distance_km ? ` · ${p.distance_km} ${t('kmAway')}` : ''}
              </span>
            }
          >
            <div className="hub-origin-line">
              <span>{isOwn ? t('near') : isNearby ? t('far') : t('hub')}</span>
              <button
                type="button"
                className="contact-inline-btn"
                onClick={() => openFarmer(p.farmer_id)}
              >
                <PhoneCall size={12} />
                <span>{t('contactFarmer')}</span>
              </button>
            </div>
          </ProductCard>
        );
      })}
    </div>
  );

  return (
    <>
      <BasketLoader visible={showBasketLoader} />
      {!showBasketLoader && showWelcome && <WelcomeModal user={user} onClose={dismissWelcome} />}

      <Header user={user} onHubClick={() => setSheet('hubs')}>
        <button
          type="button"
          className={`swiggy-orders-nav-btn ${tab === 'orders' ? 'on' : ''}`}
          onClick={() => switchTab(tab === 'orders' ? 'market' : 'orders')}
        >
          <ClipboardList size={15} />
          <span>{t('myOrders')}</span>
          {myOrders.length > 0 && <b className="orders-nav-pill">{myOrders.length}</b>}
        </button>
        <button
          type="button"
          className="swiggy-cart-btn"
          onClick={() => setSheet('cart')}
        >
          <ShoppingBag size={16} />
          <span>{t('cart')}</span>
          {lines.length > 0 && <b className="swiggy-cart-pill">{lines.length}</b>}
        </button>
      </Header>

      <main className="swiggy-shell">
        {/* Market vs My Orders Switcher */}
        <div className="farmer-tabs consumer-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'market'}
            className={tab === 'market' ? 'on' : ''}
            onClick={() => switchTab('market')}
          >
            <Store size={16} />
            <span>{t('market')}</span>
            <b>{products.length}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            className={tab === 'orders' ? 'on' : ''}
            onClick={() => switchTab('orders')}
          >
            <ClipboardList size={16} />
            <span>{t('myOrders')}</span>
            <b>{myOrders.length}</b>
          </button>
        </div>

        {tab === 'market' ? (
          <>
            <section className="swiggy-top-controls">
              <div className="swiggy-search-bar">
                <Search size={18} />
                <input
                  type="search"
                  placeholder={t('search')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <div className="swiggy-loc-actions">
                <button type="button" className="btn-outline btn-sm" onClick={() => setSheet('hubs')}>
                  <Compass size={15} />
                  <span>{t('hubNetwork')}</span>
                </button>
                {map ? (
                  <a className="btn-outline btn-sm" href={map} target="_blank" rel="noreferrer">
                    {t('detect')} ↗
                  </a>
                ) : (
                  <button type="button" className="btn-outline btn-sm" onClick={locate}>
                    <MapPin size={14} />
                    <span>{t('detect')}</span>
                  </button>
                )}
              </div>
            </section>

            <section className="promo-banner">
              <div className="promo-copy">
                <span className="promo-kicker">{t('heritageTag')}</span>
                <h1>{t('fresh')}</h1>
                <p>{t('b2')}</p>
                <div className="promo-stats">
                  <span>{t('c1')}</span>
                  <span>•</span>
                  <span>{t('c2')}</span>
                  <span>•</span>
                  <span>{t('c3')}</span>
                </div>
              </div>
              <div className="promo-visual" aria-hidden="true">
                <TempleGopuram className="promo-gopuram" />
                <img src="/produce/mango.jpg" alt="" className="promo-photo promo-p1" />
                <img src="/produce/tomato.jpg" alt="" className="promo-photo promo-p2" />
              </div>
            </section>

            <section className="swiggy-mind-section">
              <div className="section-head-split">
                <h2>{t('whatsOnMind')}</h2>
                <div className="rail-arrows">
                  <button type="button" onClick={() => scrollRail(-1)} aria-label="Scroll left">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" onClick={() => scrollRail(1)} aria-label="Scroll right">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
              <div className="swiggy-mind-rail" ref={railRef}>
                {ITEMS.map(([ta, en, imgSrc]) => (
                  <button
                    type="button"
                    key={en}
                    className={`swiggy-mind-item ${cat === ta ? 'on' : ''}`}
                    onClick={() => setCat(cat === ta ? 'all' : ta)}
                  >
                    <div className="swiggy-mind-circle">
                      <img src={imgSrc} alt={lang === 'ta' ? ta : en} loading="lazy" />
                    </div>
                    <span>{lang === 'ta' ? ta : en}</span>
                  </button>
                ))}
              </div>
            </section>

            <div className="section-divider" />

            <section className="swiggy-filter-wrap">
              <div className="filter-toolbar-top">
                <div className="swiggy-chips-row" aria-label={t('hubNetwork')}>
                  <button
                    type="button"
                    className={`swiggy-chip ${hubFilter === 'all' ? 'on' : ''}`}
                    onClick={() => setHubFilter('all')}
                  >
                    {t('allNearby')} ({products.length})
                  </button>
                  {nearbyHubDetails.map((h) => (
                    <button
                      type="button"
                      key={h.code}
                      className={`swiggy-chip ${hubFilter === h.code ? 'on' : ''}`}
                      onClick={() => setHubFilter(h.code)}
                    >
                      {h.code === user.hubNumber
                        ? `${t('myHubOnly')} (${h.code})`
                        : `${h.code} · ${lang === 'ta' ? h.name_ta : h.name_en}`}
                    </button>
                  ))}
                </div>

                <div className="sort-select-wrap">
                  <ArrowUpDown size={14} />
                  <select aria-label={t('sortBy')} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="recommended">{t('sortRecommended')}</option>
                    <option value="price_asc">{t('sortPriceLow')}</option>
                    <option value="price_desc">{t('sortPriceHigh')}</option>
                    <option value="discount">{t('sortDiscount')}</option>
                  </select>
                </div>
              </div>

              <div className="category-pills">
                {CATEGORIES.map((c) => (
                  <button type="button" key={c.key} className={cat === c.key ? 'on' : ''} onClick={() => setCat(c.key)}>
                    {t(c.key)}
                  </button>
                ))}
              </div>
            </section>

            {note && <p className="alert-banner warn">{t(note)}</p>}

            {offers.length > 0 && !q && cat === 'all' && (
              <section className="market-section">
                <div className="section-head">
                  <Percent size={18} className="section-icon-accent" />
                  <h2>{t('offers')}</h2>
                </div>
                {renderGrid(offers)}
              </section>
            )}

            <section className="market-section">
              <div className="section-head">
                <h2>{t('market')}</h2>
                <span className="count-pill">{shown.length}</span>
              </div>
              {shown.length ? renderGrid(shown) : <p className="empty-state">{t('empty')}</p>}
            </section>
          </>
        ) : (
          /* MY ORDERS TAB */
          <section className="orders-section">
            <div className="section-head">
              <h2>{t('myOrders')}</h2>
              <span className="count-pill">{myOrders.length}</span>
            </div>

            {!myOrders.length ? (
              <div className="empty-state">
                <p>{t('noOrders')}</p>
                <button type="button" className="btn-swiggy-orange btn-sm" onClick={() => switchTab('market')}>
                  {t('startShopping')}
                </button>
              </div>
            ) : (
              <div className="orders-list">
                {myOrders.map((o) => (
                  <article key={o.order_id} className="order-card">
                    <div className="order-card-head">
                      <div>
                        <strong>{o.order_id}</strong>
                        <small>
                          {new Date(o.createdAt).toLocaleString()} · {t('pickupAt')}: <b>{o.pickup_hub}</b>
                        </small>
                      </div>
                      <div className="order-head-badges">
                        <span className="paid-pill">
                          <CheckCircle2 size={12} /> {o.payment?.payment_id}
                        </span>
                        <span className={`status-pill status-${o.status.replace(/\s+/g, '-').toLowerCase()}`}>
                          {statusLabel(o.status)}
                        </span>
                      </div>
                    </div>

                    <div className="order-items-table">
                      {o.items.map((it, idx) => (
                        <div key={`${o.order_id}-${idx}`} className="order-item-line">
                          <img src={imageFor(it)} alt="" />
                          <div>
                            <strong>{itemName(it, lang)}</strong>
                            <small>
                              {it.qty_kg} {t('kg')} × ₹{it.unit_price} · {it.farmer_name} ({it.hub_code})
                            </small>
                          </div>
                          {it.farmer_phone && (
                            <a href={`tel:${it.farmer_phone}`} className="btn-outline btn-sm">
                              <Phone size={13} />
                              <span>{t('callFarmer')}</span>
                            </a>
                          )}
                          <b>₹{it.subtotal.toFixed(2)}</b>
                        </div>
                      ))}
                    </div>

                    <div className="order-card-foot">
                      <div className="order-earn-total">
                        <span>{t('total')}:</span>
                        <strong>₹{o.total.toFixed(2)}</strong>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Swiggy Floating Bottom Cart Bar */}
      {lines.length > 0 && !sheet && tab === 'market' && (
        <div className="swiggy-floating-cart">
          <div className="floating-cart-inner">
            <div>
              <strong>
                {lines.length} {lines.length === 1 ? t('itemLabel') : t('itemsLabel')} · {totalQty} {t('kg')} · ₹
                {total.toFixed(0)}
              </strong>
              <small>
                {t('pickupAt')}: {user.hubNumber}
              </small>
            </div>
            <button type="button" className="floating-cart-cta" onClick={() => setSheet('cart')}>
              <span>{t('viewCart')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Slide-over Cart Drawer OR Modal */}
      {sheet && (
        <div className={sheet === 'cart' ? 'drawer-backdrop' : 'modal-backdrop'} onClick={() => setSheet(null)}>
          <div
            className={sheet === 'cart' ? 'drawer-panel' : 'modal-panel'}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <div className="modal-title-row">
                {sheet === 'cart' ? (
                  <ShoppingBag size={20} />
                ) : sheet === 'hubs' ? (
                  <Compass size={20} />
                ) : (
                  <User size={20} />
                )}
                <h2>{sheet === 'cart' ? t('cart') : sheet === 'hubs' ? t('hubNetwork') : sheet.name}</h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setSheet(null)} aria-label={t('close')}>
                <X size={18} />
              </button>
            </div>

            {sheet === 'cart' && (
              <div className="drawer-body">
                {!lines.length && <p className="empty-state">{t('empty')}</p>}
                <div className="cart-lines">
                  {lines.map(({ p, qty }) => (
                    <div className="cart-line" key={p.product_id}>
                      <img src={imageFor(p)} alt="" />
                      <div className="cart-line-meta">
                        <strong>{itemName(p, lang)}</strong>
                        <span>
                          ₹{(priceOf(p) * qty).toFixed(2)} · {p.hub_code}
                        </span>
                      </div>
                      {swiggyAddControl(p)}
                    </div>
                  ))}
                </div>
                {lines.length > 0 && (
                  <div className="cart-summary">
                    <div className="bill-rows">
                      <div>
                        <span>{t('itemTotal')}</span>
                        <span>₹{total.toFixed(2)}</span>
                      </div>
                      <div>
                        <span>{t('pickupFee')}</span>
                        <span className="free-tag">{t('free')}</span>
                      </div>
                    </div>
                    <div className="cart-total-row">
                      <span>{t('total')}</span>
                      <strong className="swiggy-price-now">₹{total.toFixed(2)}</strong>
                    </div>
                    <button type="button" className="btn-primary btn-full btn-lg" onClick={proceedToRazorpay}>
                      <span>{t('checkout')}</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {sheet === 'hubs' && (
              <div className="hub-explorer">
                <div className="policy-box">
                  <Info size={18} />
                  <div>
                    <strong>{t('hubPolicyTitle')}</strong>
                    <p>{t('hubPolicyDesc')}</p>
                  </div>
                </div>

                <h3>{t('activeZones')}</h3>
                <div className="hub-list">
                  {nearbyHubDetails.map((h) => (
                    <div key={h.code} className={`hub-row ${h.code === user.hubNumber ? 'own' : ''}`}>
                      <div>
                        <b>{h.code}</b>
                        <span>{lang === 'ta' ? h.name_ta : h.name_en}</span>
                      </div>
                      <small>{h.code === user.hubNumber ? t('near') : t('far')}</small>
                    </div>
                  ))}
                </div>

                <h3>{t('excludedSample')}</h3>
                <div className="hub-list muted-list">
                  {distantSampleHubs.map((h) => (
                    <div key={h.code} className="hub-row excluded">
                      <div>
                        <b>{h.code}</b>
                        <span>{lang === 'ta' ? h.name_ta : h.name_en}</span>
                      </div>
                      <small>—</small>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sheet !== 'cart' && sheet !== 'hubs' && (
              <div className="farmer-modal">
                <div className="farmer-meta-card">
                  <Store size={18} />
                  <div>
                    <strong>
                      {sheet.village} · {t('hub')} {sheet.hubNumber}
                    </strong>
                    <small>
                      {lang === 'ta' ? sheet.hub_name_ta : sheet.hub_name_en} · {t('since')}{' '}
                      {new Date(sheet.since).toLocaleDateString()}
                    </small>
                  </div>
                </div>

                {/* Contact Farmer Box */}
                {sheet.phone && (
                  <div className="contact-farmer-box">
                    <div className="contact-phone-row">
                      <span>{t('farmerPhoneLabel')}</span>
                      <strong>+91 {sheet.phone}</strong>
                    </div>
                    <div className="contact-actions-grid">
                      <a href={`tel:${sheet.phone}`} className="btn-primary btn-sm">
                        <Phone size={14} />
                        <span>{t('callFarmer')}</span>
                      </a>
                      <a
                        href={`https://wa.me/91${sheet.phone}?text=${encodeURIComponent(
                          `Vanakkam ${sheet.name}, I saw your produce on Uzhavan (${sheet.hubNumber}).`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline btn-sm"
                      >
                        <MessageCircle size={14} />
                        <span>{t('whatsappFarmer')}</span>
                      </a>
                      <button type="button" className="btn-outline btn-sm" onClick={() => copyPhone(sheet.phone)}>
                        {copiedPhone === sheet.phone ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedPhone === sheet.phone ? t('copied') : t('copyPhone')}</span>
                      </button>
                    </div>
                  </div>
                )}

                <h3>{t('items')}</h3>
                <div className="cart-lines">
                  {sheet.products.map((p) => (
                    <div className="cart-line" key={p.product_id}>
                      <img src={imageFor(p)} alt="" />
                      <div className="cart-line-meta">
                        <strong>{itemName(p, lang)}</strong>
                        <span>
                          ₹{priceOf(p)} / {t('kg')}
                        </span>
                      </div>
                      {swiggyAddControl(p)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
