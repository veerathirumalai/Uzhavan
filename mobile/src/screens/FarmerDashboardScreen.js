import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  AlertTriangle,
  BarChart3,
  Camera,
  Check,
  ClipboardList,
  ImagePlus,
  IndianRupee,
  Package,
  Pencil,
  Phone,
  Plus,
  Sprout,
  Tag,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react-native';
import { useApp } from '../i18n';
import {
  CATEGORIES,
  getApiBase,
  Header,
  imageSourceFor,
  itemName,
  ITEMS,
  ProductCard,
} from '../shared';
import BasketLoader from '../components/BasketLoader';
import WelcomeModal from '../components/WelcomeModal';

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

export default function FarmerDashboardScreen({ user, showWelcome, onDismissWelcome, onLogout }) {
  const { lang, colors, t } = useApp();

  const [tab, setTab] = useState('inventory');
  const [chartMetric, setChartMetric] = useState('revenue');
  const [products, setProducts] = useState([]);
  const [discountEdits, setDiscountEdits] = useState({});
  const [savedDiscountId, setSavedDiscountId] = useState('');
  const [orders, setOrders] = useState([]);
  const [statsData, setStatsData] = useState({ total_orders: 0, total_qty_sold: 0, total_revenue: 0, items: [] });
  const [dataReady, setDataReady] = useState(false);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setMinSplashDone(true), 1350);
    return () => clearTimeout(timer);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      setErrorMsg('');
      const base = await getApiBase();
      const [pRes, oRes, sRes] = await Promise.all([
        fetch(`${base}/api/products/${user.id}`),
        fetch(`${base}/api/orders/farmer/${user.id}`),
        fetch(`${base}/api/stats/farmer/${user.id}`),
      ]);
      const pList = pRes.ok ? await pRes.json() : [];
      const oList = oRes.ok ? await oRes.json() : [];
      const sObj = sRes.ok ? await sRes.json() : { total_orders: 0, total_qty_sold: 0, total_revenue: 0, items: [] };

      setProducts(Array.isArray(pList) ? pList : []);
      setDiscountEdits(Object.fromEntries((Array.isArray(pList) ? pList : []).map((p) => [p.product_id, String(p.discount_percent || 0)])));
      setOrders(Array.isArray(oList) ? oList : []);
      if (sObj) setStatsData(sObj);
    } catch {
      setErrorMsg(t('error'));
    } finally {
      setDataReady(true);
      setRefreshing(false);
    }
  }, [user.id, t]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const kpis = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + Number(p.stock_kg || 0), 0);
    const activeOffers = products.filter((p) => (p.discount_percent || 0) > 0).length;
    return { count: products.length, totalStock: Math.round(totalStock * 10) / 10, activeOffers };
  }, [products]);

  const lowStockItems = useMemo(
    () => products.filter((p) => Number(p.stock_kg) <= LOW_STOCK_KG),
    [products]
  );

  const set = (patch) => setForm((old) => ({ ...old, ...patch }));

  const openEdit = (p) => {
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

  const pickImage = async (fromCamera) => {
    try {
      const perm = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return;

      const res = fromCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.55, base64: true })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.55, base64: true });

      if (!res.canceled && res.assets?.[0]?.base64) {
        set({ image: `data:image/jpeg;base64,${res.assets[0].base64}`, _removeImage: false });
      }
    } catch {
      setErrorMsg(t('error'));
    }
  };

  const saveForm = async () => {
    if (!form.name_tamil.trim() || !form.stock_kg || !form.price_per_kg) return;
    setSaving(true);
    try {
      const base = await getApiBase();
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
      const url = isEdit ? `${base}/api/products/${form._editingId}` : `${base}/api/products`;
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
      setErrorMsg(t('error'));
    } finally {
      setSaving(false);
    }
  };

  const applyCustomDiscount = async (p) => {
    try {
      const base = await getApiBase();
      const val = Math.min(70, Math.max(0, Math.round(Number(discountEdits[p.product_id] ?? p.discount_percent ?? 0) || 0)));
      const r = await fetch(`${base}/api/products/${p.product_id}/discount`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ farmer_id: user.id, discount_percent: val }),
      });
      if (!r.ok) throw new Error();
      setSavedDiscountId(p.product_id);
      setTimeout(() => setSavedDiscountId(''), 1500);
      loadAll();
    } catch {
      setErrorMsg(t('error'));
    }
  };

  const confirmDelete = (p) => {
    Alert.alert(t('del'), t('confirmDel'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('del'),
        style: 'destructive',
        onPress: async () => {
          try {
            const base = await getApiBase();
            await fetch(`${base}/api/products/${p.product_id}`, {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ farmer_id: user.id }),
            });
            loadAll();
          } catch {
            setErrorMsg(t('error'));
          }
        },
      },
    ]);
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const base = await getApiBase();
      await fetch(`${base}/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ farmer_id: user.id, status }),
      });
      loadAll();
    } catch {
      setErrorMsg(t('error'));
    }
  };

  const maxBar = Math.max(1, ...statsData.items.map((it) => (chartMetric === 'revenue' ? it.revenue : it.qty_sold)));
  const topSeller = statsData.items[0];
  const statusLabel = (s) =>
    s === 'Completed' ? t('statusCompleted') : s === 'Ready at Hub' ? t('statusReady') : t('statusConfirmed');
  const showBasketLoader = !dataReady || !minSplashDone;

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <BasketLoader visible={showBasketLoader} />
      <WelcomeModal visible={!showBasketLoader && showWelcome} user={user} onClose={onDismissWelcome} />

      <Header user={user} onLogout={onLogout} />

      {/* Farmer Tabs */}
      <View style={[styles.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {[
          ['inventory', t('tabInventory'), products.length, Sprout],
          ['orders', t('tabOrders'), orders.length, ClipboardList],
          ['analytics', t('tabAnalytics'), `₹${statsData.total_revenue.toFixed(0)}`, BarChart3],
        ].map(([id, label, count, Icon]) => {
          const active = tab === id;
          return (
            <Pressable
              key={id}
              onPress={() => setTab(id)}
              style={[styles.tabBtn, { backgroundColor: active ? colors.ink : colors.surfaceAlt }]}
            >
              <Icon size={14} color={active ? colors.card : colors.ink} />
              <Text style={[styles.tabText, { color: active ? colors.card : colors.ink }]} numberOfLines={1}>
                {label} ({count})
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadAll();
            }}
          />
        }
      >
        {/* Low Stock Alert Banner */}
        {lowStockItems.length > 0 && (
          <View style={[styles.lowAlert, { backgroundColor: colors.alertBg, borderColor: colors.alertBorder }]}>
            <View style={styles.lowAlertHead}>
              <AlertTriangle size={18} color={colors.orangeDark} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: colors.alertText, fontSize: 13 }}>{t('lowStockBannerTitle')}</Text>
                <Text style={{ color: colors.alertText, fontSize: 12 }}>{t('lowStockBannerDesc')}</Text>
              </View>
            </View>
            <View style={styles.lowChips}>
              {lowStockItems.map((p) => (
                <Pressable
                  key={p.product_id}
                  onPress={() => openEdit(p)}
                  style={[styles.lowChip, { backgroundColor: colors.card, borderColor: colors.orange }]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.alertText }}>
                    {itemName(p, lang)} ({p.stock_kg <= 0 ? t('outOfStockChip') : `${p.stock_kg} ${t('kg')}`})
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {errorMsg ? (
          <View style={[styles.emptyBox, { backgroundColor: colors.alertBg, borderColor: colors.alertBorder }]}>
            <Text style={{ color: colors.alertText, fontWeight: '700' }}>{errorMsg}</Text>
          </View>
        ) : null}

        {tab === 'inventory' && (
          <>
            <View style={styles.bannerCard}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.bannerTitle, { color: colors.ink }]}>
                  {t('welcome')}, {user.name}
                </Text>
                <Text style={{ fontSize: 12, color: colors.muted }}>{t('farmerSub')}</Text>
              </View>
              <Pressable onPress={() => setForm(createBlankForm())} style={[styles.addBtn, { backgroundColor: colors.orange }]}>
                <Plus size={16} color="#fff" />
                <Text style={styles.addBtnText}>{t('add')}</Text>
              </Pressable>
            </View>

            <View style={styles.kpiRow}>
              {[
                [kpis.count, t('kpiItems'), Sprout],
                [`${kpis.totalStock} ${t('kg')}`, t('kpiStock'), Package],
                [kpis.activeOffers, t('kpiOffers'), Tag],
                [`₹${statsData.total_revenue.toFixed(0)}`, t('totalEarned'), IndianRupee],
              ].map(([val, lbl, Icon], idx) => (
                <View key={idx} style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Icon size={16} color={colors.orange} />
                  <Text style={[styles.kpiVal, { color: colors.ink }]}>{val}</Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>{lbl}</Text>
                </View>
              ))}
            </View>

            {!products.length ? (
              <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ color: colors.muted }}>{t('empty')}</Text>
              </View>
            ) : (
              products.map((p) => {
                const isOut = Number(p.stock_kg) <= 0;
                const isLow = !isOut && Number(p.stock_kg) <= LOW_STOCK_KG;
                return (
                  <ProductCard
                    key={p.product_id}
                    p={p}
                    badge={
                      isOut || isLow ? (
                        <View style={[styles.alertBadge, { backgroundColor: isOut ? colors.danger : colors.orangeDark }]}>
                          <AlertTriangle size={10} color="#fff" />
                          <Text style={styles.alertBadgeText}>
                            {isOut ? t('outOfStockChip') : `${t('lowStockChip')} (${p.stock_kg} ${t('kg')})`}
                          </Text>
                        </View>
                      ) : null
                    }
                  >
                    {/* Modify Discount Control */}
                    <View style={[styles.discBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: colors.muted }}>{t('modifyDiscount')}</Text>
                      <View style={styles.discRow}>
                        <TextInput
                          keyboardType="numeric"
                          value={discountEdits[p.product_id] ?? String(p.discount_percent || 0)}
                          onChangeText={(v) => setDiscountEdits((old) => ({ ...old, [p.product_id]: v }))}
                          style={[styles.discInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
                        />
                        <Pressable
                          onPress={() => applyCustomDiscount(p)}
                          style={[styles.discApply, { backgroundColor: colors.orange }]}
                        >
                          {savedDiscountId === p.product_id ? (
                            <Check size={14} color="#fff" />
                          ) : (
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{t('applyDiscount')}</Text>
                          )}
                        </Pressable>
                      </View>
                    </View>

                    <View style={styles.cardBtns}>
                      <Pressable
                        onPress={() => openEdit(p)}
                        style={[styles.editBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
                      >
                        <Pencil size={13} color={colors.ink} />
                        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.ink }}>{t('edit')}</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => confirmDelete(p)}
                        style={[styles.editBtn, { borderColor: colors.danger, backgroundColor: colors.dangerSoft }]}
                      >
                        <Trash2 size={13} color={colors.danger} />
                        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.danger }}>{t('del')}</Text>
                      </Pressable>
                    </View>
                  </ProductCard>
                );
              })
            )}
          </>
        )}

        {tab === 'orders' && (
          <View style={{ gap: 12 }}>
            {!orders.length ? (
              <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ color: colors.muted }}>{t('noOrders')}</Text>
              </View>
            ) : (
              orders.map((o) => (
                <View key={o.order_id} style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.orderHead}>
                    <View>
                      <Text style={{ fontSize: 14, fontWeight: '800', color: colors.ink }}>{o.order_id}</Text>
                      <Text style={{ fontSize: 11, color: colors.muted }}>
                        {new Date(o.createdAt).toLocaleDateString()} · {o.pickup_hub}
                      </Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: colors.greenSoft }]}>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: colors.greenDark }}>
                        {statusLabel(o.status)}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.custRow, { backgroundColor: colors.surface }]}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.ink }}>
                      {t('customerLabel')}: {o.consumer_name} ({o.consumer_village})
                    </Text>
                    {o.consumer_phone ? (
                      <Pressable onPress={() => Linking.openURL(`tel:${o.consumer_phone}`)} style={styles.phoneChip}>
                        <Phone size={12} color={colors.greenDark} />
                        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.greenDark }}>{o.consumer_phone}</Text>
                      </Pressable>
                    ) : null}
                  </View>

                  {o.items.map((it, idx) => (
                    <View key={idx} style={[styles.orderItem, { backgroundColor: colors.surface }]}>
                      <Image source={imageSourceFor(it)} style={styles.orderItemImg} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.ink }}>{itemName(it, lang)}</Text>
                        <Text style={{ fontSize: 11, color: colors.muted }}>
                          {it.qty_kg} {t('kg')} × ₹{it.unit_price}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: colors.ink }}>₹{it.subtotal.toFixed(0)}</Text>
                    </View>
                  ))}

                  <View style={[styles.orderFoot, { borderTopColor: colors.border }]}>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: colors.greenDark }}>
                      {t('totalEarned')}: ₹{o.farmer_total.toFixed(2)}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {o.status === 'Confirmed' && (
                        <Pressable
                          onPress={() => updateOrderStatus(o.order_id, 'Ready at Hub')}
                          style={[styles.statusActionBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
                        >
                          <Text style={{ fontSize: 11, fontWeight: '800', color: colors.ink }}>{t('markReady')}</Text>
                        </Pressable>
                      )}
                      {o.status !== 'Completed' && (
                        <Pressable
                          onPress={() => updateOrderStatus(o.order_id, 'Completed')}
                          style={[styles.statusActionBtn, { borderColor: colors.green, backgroundColor: colors.green }]}
                        >
                          <Text style={{ fontSize: 11, fontWeight: '800', color: '#fff' }}>{t('markDone')}</Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {tab === 'analytics' && (
          <View style={{ gap: 12 }}>
            <View style={styles.kpiRow}>
              {[
                [`₹${statsData.total_revenue.toFixed(0)}`, t('totalEarned'), IndianRupee],
                [`${statsData.total_qty_sold} ${t('kg')}`, t('totalSoldKg'), Package],
                [statsData.total_orders, t('totalOrdersCount'), ClipboardList],
                [topSeller ? itemName(topSeller, lang) : '—', t('topSeller'), TrendingUp],
              ].map(([val, lbl, Icon], idx) => (
                <View key={idx} style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Icon size={16} color={colors.orange} />
                  <Text style={[styles.kpiVal, { color: colors.ink }]} numberOfLines={1}>
                    {val}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.muted }}>{lbl}</Text>
                </View>
              ))}
            </View>

            {!statsData.items.length ? (
              <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ color: colors.muted, textAlign: 'center' }}>{t('noSalesYet')}</Text>
              </View>
            ) : (
              <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.chartHead}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: colors.ink }}>{t('salesBarTitle')}</Text>
                  <View style={[styles.metricToggle, { backgroundColor: colors.surfaceAlt }]}>
                    <Pressable
                      onPress={() => setChartMetric('revenue')}
                      style={[styles.metricBtn, chartMetric === 'revenue' && { backgroundColor: colors.orange }]}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '800', color: chartMetric === 'revenue' ? '#fff' : colors.muted }}>
                        {t('metricRevenue')}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setChartMetric('qty')}
                      style={[styles.metricBtn, chartMetric === 'qty' && { backgroundColor: colors.green }]}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '800', color: chartMetric === 'qty' ? '#fff' : colors.muted }}>
                        {t('metricQty')}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.barsContainer}>
                  {statsData.items.map((it) => {
                    const val = chartMetric === 'revenue' ? it.revenue : it.qty_sold;
                    const heightPct = Math.max(10, Math.round((val / maxBar) * 140));
                    return (
                      <View key={it.name_tamil} style={styles.barCol}>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: colors.ink }}>
                          {chartMetric === 'revenue' ? `₹${val.toFixed(0)}` : `${val}${t('kg')}`}
                        </Text>
                        <View style={[styles.barTrack, { backgroundColor: colors.surfaceAlt }]}>
                          <View
                            style={{
                              width: '100%',
                              height: heightPct,
                              borderRadius: 6,
                              backgroundColor: chartMetric === 'revenue' ? colors.orange : colors.green,
                            }}
                          />
                        </View>
                        <Text style={{ fontSize: 11, color: colors.muted, textAlign: 'center' }} numberOfLines={1}>
                          {itemName(it, lang)}
                        </Text>
                      </View>
                    );
                  })}
                </ScrollView>

                <Text style={{ fontSize: 14, fontWeight: '800', color: colors.ink, marginTop: 6 }}>{t('itemBreakdown')}</Text>
                {statsData.items.map((it) => (
                  <View key={it.name_tamil} style={[styles.orderItem, { backgroundColor: colors.surface }]}>
                    <Image source={imageSourceFor(it)} style={styles.orderItemImg} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: colors.ink }}>{itemName(it, lang)}</Text>
                      <Text style={{ fontSize: 11, color: colors.muted }}>
                        {it.qty_sold} {t('kg')} · {it.orders_count} {t('totalOrdersCount')}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: colors.greenDark }}>₹{it.revenue.toFixed(2)}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Add / Edit Produce Modal */}
      <Modal visible={Boolean(form)} transparent animationType="slide" onRequestClose={() => setForm(null)}>
        {form && (
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.modalHead}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: colors.ink }}>
                  {form._editingId ? t('editTitle') : t('pick')}
                </Text>
                <Pressable onPress={() => setForm(null)} style={[styles.closeBtn, { backgroundColor: colors.surfaceAlt }]}>
                  <X size={18} color={colors.ink} />
                </Pressable>
              </View>

              <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ gap: 10 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {ITEMS.map(([ta, en, imgAsset, , dbCat]) => {
                    const selected = form.name_tamil === ta;
                    return (
                      <Pressable
                        key={en}
                        onPress={() => set({ name_tamil: ta, name_en: en, category: dbCat })}
                        style={[
                          styles.pickBtn,
                          {
                            backgroundColor: selected ? colors.alertBg : colors.surface,
                            borderColor: selected ? colors.orange : colors.border,
                          },
                        ]}
                      >
                        <Image source={imgAsset} style={styles.pickImg} />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: colors.ink }} numberOfLines={1}>
                          {lang === 'ta' ? ta : en}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('custom')}</Text>
                <TextInput
                  value={form.name_tamil}
                  onChangeText={(v) => set({ name_tamil: v })}
                  style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
                />

                <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('customEn')}</Text>
                <TextInput
                  value={form.name_en}
                  onChangeText={(v) => set({ name_en: v })}
                  style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
                />

                <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('category')}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {CATEGORIES.filter((c) => c.db).map((c) => (
                    <Pressable
                      key={c.key}
                      onPress={() => set({ category: c.db })}
                      style={[
                        styles.catChip,
                        {
                          backgroundColor: form.category === c.db ? colors.orange : colors.surface,
                          borderColor: form.category === c.db ? colors.orange : colors.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '700', color: form.category === c.db ? '#fff' : colors.ink }}>
                        {t(c.key)}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('qty')}</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={form.stock_kg}
                      onChangeText={(v) => set({ stock_kg: v })}
                      style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('price')}</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={form.price_per_kg}
                      onChangeText={(v) => set({ price_per_kg: v })}
                      style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
                    />
                  </View>
                </View>

                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('discountLabel')}</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={form.discount_percent}
                      onChangeText={(v) => set({ discount_percent: v })}
                      style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('harvestDateLabel')}</Text>
                    <TextInput
                      value={form.harvest_date}
                      onChangeText={(v) => set({ harvest_date: v })}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={colors.muted}
                      style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
                    />
                  </View>
                </View>

                <Text style={[styles.fieldLabel, { color: colors.ink }]}>{t('photo')}</Text>
                <View style={[styles.uploadBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Image source={imageSourceFor(form)} style={styles.uploadPreview} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <Pressable onPress={() => pickImage(true)} style={[styles.photoBtn, { backgroundColor: colors.orange }]}>
                        <Camera size={14} color="#fff" />
                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{t('takePhoto')}</Text>
                      </Pressable>
                      <Pressable onPress={() => pickImage(false)} style={[styles.photoBtn, { backgroundColor: colors.green }]}>
                        <ImagePlus size={14} color="#fff" />
                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{t('chooseGallery')}</Text>
                      </Pressable>
                    </View>
                    {form.image ? (
                      <Pressable onPress={() => set({ image: undefined, _removeImage: true })}>
                        <Text style={{ color: colors.danger, fontSize: 12, fontWeight: '700' }}>{t('removePhoto')}</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </ScrollView>

              <Pressable
                onPress={saveForm}
                disabled={saving}
                style={[styles.saveBtn, { backgroundColor: colors.green }]}
              >
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>
                  {form._editingId ? t('update') : t('save')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabBar: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1 },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 9, borderRadius: 10 },
  tabText: { fontSize: 12, fontWeight: '800' },
  scroll: { padding: 14, paddingBottom: 40, gap: 12 },
  lowAlert: { borderRadius: 14, borderWidth: 1.5, padding: 12, gap: 8 },
  lowAlertHead: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  lowChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  lowChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  bannerCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  bannerTitle: { fontSize: 19, fontWeight: '800' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpiCard: { width: '48.5%', borderRadius: 12, borderWidth: 1, padding: 12, gap: 4 },
  kpiVal: { fontSize: 18, fontWeight: '900' },
  alertBadge: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  alertBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  discBox: { padding: 8, borderRadius: 10, borderWidth: 1, gap: 4 },
  discRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  discInput: { flex: 1, height: 34, borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, fontSize: 13, fontWeight: '700' },
  discApply: { height: 34, minWidth: 64, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cardBtns: { flexDirection: 'row', gap: 8 },
  editBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  emptyBox: { padding: 24, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
  orderCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  orderHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  statusPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  custRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 8, borderRadius: 8, flexWrap: 'wrap', gap: 6 },
  phoneChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  orderItem: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 10 },
  orderItemImg: { width: 40, height: 40, borderRadius: 8 },
  orderFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTopWidth: 1, flexWrap: 'wrap', gap: 8 },
  statusActionBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  chartCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 12 },
  chartHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  metricToggle: { flexDirection: 'row', padding: 3, borderRadius: 999, gap: 3 },
  metricBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  barsContainer: { flexDirection: 'row', alignItems: 'flex-end', gap: 14, paddingTop: 12, paddingBottom: 6, minHeight: 190 },
  barCol: { width: 64, alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  barTrack: { width: 32, height: 145, borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, borderWidth: 1, padding: 18, gap: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pickBtn: { width: 82, padding: 6, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', gap: 4 },
  pickImg: { width: 46, height: 46, borderRadius: 23 },
  fieldLabel: { fontSize: 12, fontWeight: '700' },
  input: { minHeight: 40, borderRadius: 9, borderWidth: 1, paddingHorizontal: 10, fontSize: 14 },
  catChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  twoCol: { flexDirection: 'row', gap: 10 },
  uploadBox: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, borderWidth: 1 },
  uploadPreview: { width: 76, height: 60, borderRadius: 8 },
  photoBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, borderRadius: 8 },
  saveBtn: { minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
