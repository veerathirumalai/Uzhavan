import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  ImagePlus,
  IndianRupee,
  MapPin,
  Package,
  Pencil,
  Phone,
  Plus,
  Sprout,
  Tag,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useLang } from '../i18n';
import { API, CATEGORIES, getUser, Header, ProductCard, ITEMS, imageFor, itemName } from '../shared';
import BasketLoader from './BasketLoader';
import WelcomeModal from './WelcomeModal';

const LOW_STOCK_KG = 5;

const todayIsoDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const toIsoDateInput = (val) => {
  if (!val) return todayIsoDate();
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return todayIsoDate();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const createBlankForm = () => ({
  _editingId: null,
  name_tamil: '',
  name_en: '',
  category: 'காய்கறிகள்',
  stock_kg: '',
  price_per_kg: '',
  discount_percent: '0',
  harvest_date: todayIsoDate(),
  image: undefined,
  _removeImage: false,
});

async function compressPhoto(file) {
  const maxSide = 720;
  let width;
  let height;
  let source;

  try {
    const bmp = await createImageBitmap(file);
    width = bmp.width;
    height = bmp.height;
    source = bmp;
  } catch {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });
    width = img.width;
    height = img.height;
    source = img;
  }

  const scale = Math.min(1, maxSide / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);

  let quality = 0.8;
  let result = canvas.toDataURL('image/jpeg', quality);
  while (result.length > 1400000 && quality > 0.35) {
    quality -= 0.12;
    result = canvas.toDataURL('image/jpeg', quality);
  }
  return result;
}

export default function FarmerDashboard() {
  const { lang, t } = useLang();
  const user = getUser();
  const fileRef = useRef(null);

  const [tab, setTab] = useState('inventory'); // inventory | orders | analytics
  const [chartMetric, setChartMetric] = useState('revenue'); // revenue | qty
  const [products, setProducts] = useState([]);
  const [discountEdits, setDiscountEdits] = useState({});
  const [savedDiscountId, setSavedDiscountId] = useState('');
  const [orders, setOrders] = useState([]);
  const [statsData, setStatsData] = useState({ total_orders: 0, total_qty_sold: 0, total_revenue: 0, items: [] });
  const [dataReady, setDataReady] = useState(() => !user?.id);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => sessionStorage.getItem('uzhavan_show_welcome') === '1');
  const [hubMeta, setHubMeta] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinSplashDone(true), 1400);
    return () => clearTimeout(timer);
  }, []);

  const loadAll = useCallback(() => {
    if (!user?.id) return;
    Promise.all([
      fetch(`${API}/api/products/${user.id}`).then((r) => (r.ok ? r.json() : Promise.reject(r))),
      fetch(`${API}/api/orders/farmer/${user.id}`).then((r) => (r.ok ? r.json() : [])),
      fetch(`${API}/api/stats/farmer/${user.id}`).then((r) =>
        r.ok ? r.json() : { total_orders: 0, total_qty_sold: 0, total_revenue: 0, items: [] }
      ),
    ])
      .then(([prodList, orderList, statsObj]) => {
        const list = Array.isArray(prodList) ? prodList : [];
        setProducts(list);
        setDiscountEdits(Object.fromEntries(list.map((p) => [p.product_id, String(p.discount_percent || 0)])));
        setOrders(Array.isArray(orderList) ? orderList : []);
        if (statsObj) setStatsData(statsObj);
      })
      .catch(() => setError('error'))
      .finally(() => setDataReady(true));
  }, [user?.id]);

  useEffect(loadAll, [loadAll]);

  useEffect(() => {
    if (!user?.hubNumber) return;
    fetch(`${API}/api/hubs?hub=${encodeURIComponent(user.hubNumber)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setHubMeta)
      .catch(() => {});
  }, [user?.hubNumber]);

  const kpis = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + Number(p.stock_kg || 0), 0);
    const activeOffers = products.filter((p) => (p.discount_percent || 0) > 0).length;
    return { count: products.length, totalStock: Math.round(totalStock * 10) / 10, activeOffers };
  }, [products]);

  const lowStockItems = useMemo(
    () => products.filter((p) => Number(p.stock_kg) <= LOW_STOCK_KG),
    [products]
  );

  if (user?.role !== 'farmer') return <Navigate to="/" />;

  const showBasketLoader = !dataReady || !minSplashDone;
  const set = (patch) => setForm((old) => ({ ...old, ...patch }));

  const dismissWelcome = () => {
    sessionStorage.removeItem('uzhavan_show_welcome');
    setShowWelcome(false);
  };

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setError('');
    try {
      const image = await compressPhoto(file);
      set({ image, _removeImage: false });
    } catch {
      setError('error');
    }
  };

  const openEdit = (p) => {
    setError('');
    setForm({
      _editingId: p.product_id,
      name_tamil: p.name_tamil,
      name_en: p.name_en || '',
      category: p.category,
      stock_kg: String(p.stock_kg),
      price_per_kg: String(p.price_per_kg),
      discount_percent: String(p.discount_percent || 0),
      harvest_date: toIsoDateInput(p.harvest_date || p.createdAt),
      image: p.image || undefined,
      _removeImage: false,
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const isEdit = Boolean(form._editingId);
      const clampedDiscount = Math.min(70, Math.max(0, Number(form.discount_percent || 0)));
      const payload = {
        farmer_id: user.id,
        name_tamil: form.name_tamil.trim(),
        name_en: form.name_en.trim() || undefined,
        category: form.category,
        stock_kg: Number(form.stock_kg),
        price_per_kg: Number(form.price_per_kg),
        discount_percent: clampedDiscount,
        harvest_date: form.harvest_date ? new Date(form.harvest_date).toISOString() : undefined,
        ...(form._removeImage ? { image: null } : form.image ? { image: form.image } : {}),
      };
      const url = isEdit ? `${API}/api/products/${form._editingId}` : `${API}/api/products`;
      const method = isEdit ? 'PATCH' : 'POST';
      const r = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error();
      setForm(null);
      loadAll();
    } catch {
      setError('error');
    } finally {
      setSaving(false);
    }
  };

  const applyCustomDiscount = (p) => {
    const raw = discountEdits[p.product_id] ?? String(p.discount_percent || 0);
    const val = Math.min(70, Math.max(0, Math.round(Number(raw) || 0)));
    fetch(`${API}/api/products/${p.product_id}/discount`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ farmer_id: user.id, discount_percent: val }),
    })
      .then((r) => {
        if (!r.ok) throw new Error();
        setSavedDiscountId(p.product_id);
        setTimeout(() => setSavedDiscountId(''), 1600);
        loadAll();
      })
      .catch(() => setError('error'));
  };

  const removeProduct = (p) => {
    if (!window.confirm(t('confirmDel'))) return;
    fetch(`${API}/api/products/${p.product_id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ farmer_id: user.id }),
    })
      .then((r) => (r.ok ? loadAll() : setError('error')))
      .catch(() => setError('error'));
  };

  const updateOrderStatus = (orderId, status) =>
    fetch(`${API}/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ farmer_id: user.id, status }),
    })
      .then((r) => (r.ok ? loadAll() : setError('error')))
      .catch(() => setError('error'));

  const stale = (p) => p.stock_kg > 0 && new Date() - new Date(p.harvest_date || p.createdAt) > 2 * 864e5;
  const maxBarValue = Math.max(
    1,
    ...statsData.items.map((it) => (chartMetric === 'revenue' ? it.revenue : it.qty_sold))
  );
  const topSeller = statsData.items[0];

  const statusLabel = (s) =>
    s === 'Completed' ? t('statusCompleted') : s === 'Ready at Hub' ? t('statusReady') : t('statusConfirmed');

  return (
    <>
      <BasketLoader visible={showBasketLoader} />
      {!showBasketLoader && showWelcome && <WelcomeModal user={user} onClose={dismissWelcome} />}

      <Header user={user} />

      <main className="swiggy-shell">
        <section className="farmer-banner">
          <div>
            <span className="eyebrow">
              <MapPin size={14} /> {t('kpiHub')}: <b>{user.hubNumber}</b>{' '}
              {hubMeta ? `— ${lang === 'ta' ? hubMeta.name_ta : hubMeta.name_en}` : ''}
            </span>
            <h1>
              {t('welcome')}, {user.name}
            </h1>
            <p className="muted">{t('farmerSub')}</p>
          </div>
          <button
            type="button"
            className="btn-swiggy-orange btn-lg"
            onClick={() => {
              setError('');
              setForm(createBlankForm());
            }}
          >
            <Plus size={18} />
            <span>{t('add')}</span>
          </button>
        </section>

        {/* Low Stock / Reducing Products Warning Alert */}
        {lowStockItems.length > 0 && (
          <section className="low-stock-alert" role="alert">
            <div className="low-stock-head">
              <AlertTriangle size={20} />
              <div>
                <strong>{t('lowStockBannerTitle')}</strong>
                <p>{t('lowStockBannerDesc')}</p>
              </div>
            </div>
            <div className="low-stock-chips">
              {lowStockItems.map((p) => (
                <button
                  type="button"
                  key={p.product_id}
                  className={p.stock_kg <= 0 ? 'out' : 'low'}
                  onClick={() => openEdit(p)}
                >
                  <span>{itemName(p, lang)}</span>
                  <b>{p.stock_kg <= 0 ? t('outOfStockChip') : `${p.stock_kg} ${t('kg')}`}</b>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Farmer Navigation Tabs */}
        <div className="farmer-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'inventory'}
            className={tab === 'inventory' ? 'on' : ''}
            onClick={() => setTab('inventory')}
          >
            <Sprout size={16} />
            <span>{t('tabInventory')}</span>
            <b>{products.length}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            className={tab === 'orders' ? 'on' : ''}
            onClick={() => setTab('orders')}
          >
            <ClipboardList size={16} />
            <span>{t('tabOrders')}</span>
            <b>{orders.length}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'analytics'}
            className={tab === 'analytics' ? 'on' : ''}
            onClick={() => setTab('analytics')}
          >
            <BarChart3 size={16} />
            <span>{t('tabAnalytics')}</span>
            <b>₹{statsData.total_revenue.toFixed(0)}</b>
          </button>
        </div>

        {error && !form && <p className="alert-banner warn">{t(error)}</p>}

        {/* TAB 1: PRODUCE INVENTORY */}
        {tab === 'inventory' && (
          <>
            <section className="kpi-grid">
              <div className="kpi-card">
                <Sprout size={20} />
                <div>
                  <strong>{kpis.count}</strong>
                  <span>{t('kpiItems')}</span>
                </div>
              </div>
              <div className="kpi-card">
                <Package size={20} />
                <div>
                  <strong>
                    {kpis.totalStock} {t('kg')}
                  </strong>
                  <span>{t('kpiStock')}</span>
                </div>
              </div>
              <div className="kpi-card">
                <Tag size={20} />
                <div>
                  <strong>{kpis.activeOffers}</strong>
                  <span>{t('kpiOffers')}</span>
                </div>
              </div>
              <div className="kpi-card">
                <IndianRupee size={20} />
                <div>
                  <strong>₹{statsData.total_revenue.toFixed(0)}</strong>
                  <span>{t('totalEarned')}</span>
                </div>
              </div>
            </section>

            <div className="section-head">
              <h2>{t('mine')}</h2>
            </div>

            {!products.length && <p className="empty-state">{t('empty')}</p>}

            <div className="swiggy-grid">
              {products.map((p) => {
                const isOut = Number(p.stock_kg) <= 0;
                const isLow = !isOut && Number(p.stock_kg) <= LOW_STOCK_KG;
                const draftDiscount = discountEdits[p.product_id] ?? String(p.discount_percent || 0);
                return (
                  <ProductCard
                    key={p.product_id}
                    p={p}
                    badge={
                      isOut || isLow ? (
                        <span className={`stock-alert-badge ${isOut ? 'out' : 'low'}`}>
                          <AlertTriangle size={11} />
                          {isOut ? t('outOfStockChip') : `${t('lowStockChip')} (${p.stock_kg} ${t('kg')})`}
                        </span>
                      ) : (
                        <span className="photo-badge">
                          <Camera size={11} /> {p.image ? 'Uploaded' : 'Catalog'}
                        </span>
                      )
                    }
                  >
                    {stale(p) && <p className="stale-tip">{t('unsold')}</p>}

                    {/* Modify Discount Control */}
                    <div className="discount-modify-box">
                      <label className="discount-modify-label">
                        <span>{t('modifyDiscount')}</span>
                        <div className="discount-input-row">
                          <input
                            type="number"
                            min="0"
                            max="70"
                            value={draftDiscount}
                            onChange={(e) =>
                              setDiscountEdits((old) => ({ ...old, [p.product_id]: e.target.value }))
                            }
                          />
                          <button
                            type="button"
                            className="btn-discount-apply"
                            onClick={() => applyCustomDiscount(p)}
                          >
                            {savedDiscountId === p.product_id ? <Check size={14} /> : t('applyDiscount')}
                          </button>
                        </div>
                      </label>
                    </div>

                    <div className="card-actions-row">
                      <button type="button" className="btn-outline" onClick={() => openEdit(p)}>
                        <Pencil size={14} />
                        <span>{t('edit')}</span>
                      </button>
                      <button type="button" className="btn-danger-ghost" onClick={() => removeProduct(p)}>
                        <Trash2 size={14} />
                        <span>{t('del')}</span>
                      </button>
                    </div>
                  </ProductCard>
                );
              })}
            </div>
          </>
        )}

        {/* TAB 2: ORDERS RECEIVED FOR THIS FARMER */}
        {tab === 'orders' && (
          <section className="orders-section">
            <div className="section-head">
              <h2>{t('tabOrders')}</h2>
              <span className="count-pill">{orders.length}</span>
            </div>

            {!orders.length ? (
              <p className="empty-state">{t('noOrders')}</p>
            ) : (
              <div className="orders-list">
                {orders.map((o) => (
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
                          <CheckCircle2 size={12} /> Paid ({o.payment?.payment_id})
                        </span>
                        <span className={`status-pill status-${o.status.replace(/\s+/g, '-').toLowerCase()}`}>
                          {statusLabel(o.status)}
                        </span>
                      </div>
                    </div>

                    <div className="order-customer-bar">
                      <span>
                        <b>{t('customerLabel')}:</b> {o.consumer_name} ({o.consumer_village})
                      </span>
                      {o.consumer_phone && (
                        <a href={`tel:${o.consumer_phone}`} className="btn-outline btn-sm">
                          <Phone size={13} />
                          <span>{o.consumer_phone}</span>
                        </a>
                      )}
                    </div>

                    <div className="order-items-table">
                      {o.items.map((it, idx) => (
                        <div key={`${o.order_id}-${idx}`} className="order-item-line">
                          <img src={imageFor(it)} alt="" />
                          <div>
                            <strong>{itemName(it, lang)}</strong>
                            <small>
                              {it.qty_kg} {t('kg')} × ₹{it.unit_price}
                            </small>
                          </div>
                          <b>₹{it.subtotal.toFixed(2)}</b>
                        </div>
                      ))}
                    </div>

                    <div className="order-card-foot">
                      <div className="order-earn-total">
                        <span>{t('totalEarned')}:</span>
                        <strong>₹{o.farmer_total.toFixed(2)}</strong>
                      </div>
                      <div className="order-status-actions">
                        {o.status === 'Confirmed' && (
                          <button
                            type="button"
                            className="btn-outline btn-sm"
                            onClick={() => updateOrderStatus(o.order_id, 'Ready at Hub')}
                          >
                            {t('markReady')}
                          </button>
                        )}
                        {o.status !== 'Completed' && (
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            onClick={() => updateOrderStatus(o.order_id, 'Completed')}
                          >
                            {t('markDone')}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: SALES STATS & BAR GRAPH */}
        {tab === 'analytics' && (
          <section className="analytics-section">
            <div className="kpi-grid">
              <div className="kpi-card">
                <IndianRupee size={20} />
                <div>
                  <strong>₹{statsData.total_revenue.toFixed(2)}</strong>
                  <span>{t('totalEarned')}</span>
                </div>
              </div>
              <div className="kpi-card">
                <Package size={20} />
                <div>
                  <strong>
                    {statsData.total_qty_sold} {t('kg')}
                  </strong>
                  <span>{t('totalSoldKg')}</span>
                </div>
              </div>
              <div className="kpi-card">
                <ClipboardList size={20} />
                <div>
                  <strong>{statsData.total_orders}</strong>
                  <span>{t('totalOrdersCount')}</span>
                </div>
              </div>
              <div className="kpi-card">
                <TrendingUp size={20} />
                <div>
                  <strong>{topSeller ? itemName(topSeller, lang) : '—'}</strong>
                  <span>{t('topSeller')}</span>
                </div>
              </div>
            </div>

            {!statsData.items.length ? (
              <p className="empty-state">{t('noSalesYet')}</p>
            ) : (
              <div className="analytics-grid">
                <div className="chart-card">
                  <div className="chart-card-head">
                    <h2>{t('salesBarTitle')}</h2>
                    <div className="lang-pill">
                      <button
                        type="button"
                        className={chartMetric === 'revenue' ? 'on' : ''}
                        onClick={() => setChartMetric('revenue')}
                      >
                        {t('metricRevenue')}
                      </button>
                      <button
                        type="button"
                        className={chartMetric === 'qty' ? 'on' : ''}
                        onClick={() => setChartMetric('qty')}
                      >
                        {t('metricQty')}
                      </button>
                    </div>
                  </div>

                  <div className="bar-chart-vertical" role="img" aria-label={t('salesBarTitle')}>
                    {statsData.items.map((it) => {
                      const val = chartMetric === 'revenue' ? it.revenue : it.qty_sold;
                      const pct = Math.max(8, Math.round((val / maxBarValue) * 100));
                      return (
                        <div key={it.name_tamil} className="bar-col">
                          <span className="bar-val">
                            {chartMetric === 'revenue' ? `₹${val.toFixed(0)}` : `${val} ${t('kg')}`}
                          </span>
                          <div className="bar-track">
                            <div
                              className={`bar-fill ${chartMetric}`}
                              style={{ height: `${pct}%` }}
                              title={`${itemName(it, lang)}: ₹${it.revenue} (${it.qty_sold} kg)`}
                            />
                          </div>
                          <span className="bar-label">{itemName(it, lang)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="chart-card">
                  <h2>{t('itemBreakdown')}</h2>
                  <div className="breakdown-list">
                    {statsData.items.map((it) => (
                      <div key={it.name_tamil} className="breakdown-row">
                        <img src={imageFor(it)} alt="" />
                        <div className="breakdown-meta">
                          <strong>{itemName(it, lang)}</strong>
                          <small>
                            {it.qty_sold} {t('kg')} · {it.orders_count} {t('totalOrdersCount')}
                          </small>
                        </div>
                        <b className="breakdown-rev">₹{it.revenue.toFixed(2)}</b>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {form && (
        <div className="modal-backdrop" onClick={() => setForm(null)}>
          <form className="modal-panel modal-wide" onSubmit={save} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>{form._editingId ? t('editTitle') : t('pick')}</h2>
              <button type="button" className="icon-btn" onClick={() => setForm(null)} aria-label={t('close')}>
                <X size={18} />
              </button>
            </div>

            <div className="picker-grid">
              {ITEMS.map(([ta, en, imgSrc, , dbCat]) => (
                <button
                  type="button"
                  key={en}
                  className={form.name_tamil === ta ? 'on' : ''}
                  onClick={() => set({ name_tamil: ta, name_en: en, category: dbCat })}
                >
                  <img src={imgSrc} alt="" />
                  <small>{lang === 'ta' ? ta : en}</small>
                </button>
              ))}
            </div>

            <div className="form-two">
              <label>
                <span>{t('custom')}</span>
                <input required value={form.name_tamil} onChange={(e) => set({ name_tamil: e.target.value })} />
              </label>
              <label>
                <span>{t('customEn')}</span>
                <input value={form.name_en} onChange={(e) => set({ name_en: e.target.value })} placeholder="Optional" />
              </label>
            </div>

            <div className="form-two">
              <label>
                <span>{t('category')}</span>
                <select value={form.category} onChange={(e) => set({ category: e.target.value })}>
                  {CATEGORIES.filter((c) => c.db).map((c) => (
                    <option key={c.key} value={c.db}>
                      {t(c.key)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>{t('harvestDateLabel')}</span>
                <input
                  type="date"
                  max={todayIsoDate()}
                  value={form.harvest_date}
                  onChange={(e) => set({ harvest_date: e.target.value })}
                  required
                />
              </label>
            </div>

            <div className="form-three">
              <label>
                <span>{t('qty')}</span>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={form.stock_kg}
                  onChange={(e) => set({ stock_kg: e.target.value })}
                />
              </label>
              <label>
                <span>{t('price')}</span>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.price_per_kg}
                  onChange={(e) => set({ price_per_kg: e.target.value })}
                />
              </label>
              <label>
                <span>{t('discountLabel')}</span>
                <input
                  type="number"
                  min="0"
                  max="70"
                  value={form.discount_percent}
                  onChange={(e) => set({ discount_percent: e.target.value })}
                />
              </label>
            </div>

            <div className="upload-section">
              <span className="upload-label">{t('photo')}</span>
              <div
                className={`upload-dropzone ${dragging ? 'dragging' : ''}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />

                <img className="upload-preview" src={imageFor(form)} alt="" />

                <div className="upload-copy">
                  <div className="upload-icon-row">
                    <ImagePlus size={19} />
                    <strong>{t('photoDrop')}</strong>
                  </div>
                  <small>{t('photoHint')}</small>
                  <span className={`photo-status ${form.image ? 'has-photo' : ''}`}>
                    {form.image ? t('photoAdded') : t('photoDefault')}
                  </span>
                  {form.image && (
                    <button
                      type="button"
                      className="btn-link danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        set({ image: undefined, _removeImage: true });
                        if (fileRef.current) fileRef.current.value = '';
                      }}
                    >
                      {t('removePhoto')}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {error && <p className="alert-banner warn">{t(error)}</p>}

            <div className="modal-actions">
              <button type="button" className="btn-outline" onClick={() => setForm(null)}>
                {t('cancel')}
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {form._editingId ? t('update') : t('save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
