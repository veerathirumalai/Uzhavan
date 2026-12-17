import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ArrowRight,
  ClipboardList,
  Compass,
  Info,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  PhoneCall,
  Plus,
  Search,
  ShoppingBag,
  Store,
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
  priceOf,
  ProductCard,
  catOf,
} from '../shared';
import { TempleGopuramSvg } from '../Culture';
import BasketLoader from '../components/BasketLoader';
import WelcomeModal from '../components/WelcomeModal';

export default function ConsumerDashboardScreen({
  user,
  showWelcome,
  onDismissWelcome,
  onLogout,
  onOpenPayment,
  initialTab = 'market',
  refreshKey = 0,
}) {
  const { lang, colors, t } = useApp();
  const cartKey = `uzhavan_cart_${user?.id}`;

  const [tab, setTab] = useState(initialTab);
  const [products, setProducts] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [allHubs, setAllHubs] = useState([]);
  const [hubMeta, setHubMeta] = useState(null);
  const [dataReady, setDataReady] = useState(false);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hubFilter, setHubFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [cart, setCart] = useState({});
  const [sheet, setSheet] = useState(null); // 'cart' | 'hubs' | farmer obj
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const timer = setTimeout(() => setMinSplashDone(true), 1400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(cartKey)
      .then((raw) => raw && setCart(JSON.parse(raw)))
      .catch(() => {});
  }, [cartKey]);

  useEffect(() => {
    AsyncStorage.setItem(cartKey, JSON.stringify(cart)).catch(() => {});
  }, [cartKey, cart]);

  const fetchMarket = useCallback(async () => {
    try {
      setErrorMsg('');
      const base = await getApiBase();
      const [prodRes, ordersRes, hubsRes] = await Promise.all([
        fetch(`${base}/api/products?hub=${encodeURIComponent(user.hubNumber || '')}`),
        fetch(`${base}/api/orders/customer/${user.id}`),
        fetch(`${base}/api/hubs`),
      ]);
      if (prodRes.ok) setProducts(await prodRes.json());
      if (ordersRes.ok) setMyOrders(await ordersRes.json());
      if (hubsRes.ok) {
        const list = await hubsRes.json();
        if (Array.isArray(list)) {
          setAllHubs(list);
          setHubMeta(list.find((h) => h.code === user.hubNumber) || null);
        }
      }
    } catch {
      setErrorMsg(t('error'));
    } finally {
      setDataReady(true);
      setRefreshing(false);
    }
  }, [user.hubNumber, user.id, t]);

  useEffect(() => {
    fetchMarket();
  }, [fetchMarket, refreshKey]);

  const nearbyHubDetails = useMemo(() => {
    if (!hubMeta || !allHubs.length) return [];
    return hubMeta.nearby_codes.map((c) => allHubs.find((h) => h.code === c)).filter(Boolean);
  }, [hubMeta, allHubs]);

  const distantSampleHubs = useMemo(() => {
    if (!hubMeta || !allHubs.length) return [];
    return allHubs.filter((h) => !hubMeta.nearby_codes.includes(h.code)).slice(0, 5);
  }, [hubMeta, allHubs]);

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

  const openFarmer = async (id) => {
    try {
      const base = await getApiBase();
      const r = await fetch(`${base}/api/farmers/${id}`);
      if (r.ok) setSheet(await r.json());
    } catch {
      setErrorMsg(t('error'));
    }
  };

  const filtered = products.filter((p) => {
    const matchHub = hubFilter === 'all' ? true : p.hub_code === hubFilter;
    const matchCat = cat === 'all' || catOf(p) === cat || p.name_tamil === cat;
    const q = query.trim().toLowerCase();
    const hay = `${itemName(p, 'ta')} ${itemName(p, 'en')} ${p.farmer_name || ''} ${p.village || ''} ${p.hub_code || ''}`.toLowerCase();
    return matchHub && matchCat && hay.includes(q);
  });

  const shown = [...filtered].sort((a, b) => {
    if (sortBy === 'price_asc') return priceOf(a) - priceOf(b);
    if (sortBy === 'price_desc') return priceOf(b) - priceOf(a);
    if (sortBy === 'discount') return (b.discount_percent || 0) - (a.discount_percent || 0);
    return 0;
  });

  const renderAddBtn = (p) =>
    cart[p.product_id] ? (
      <View style={[styles.stepper, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Pressable onPress={() => change(p, -1)} style={styles.stepBtn}>
          <Minus size={14} color={colors.green} />
        </Pressable>
        <Text style={[styles.stepQty, { color: colors.green }]}>{cart[p.product_id].qty}</Text>
        <Pressable onPress={() => change(p, 1)} style={styles.stepBtn}>
          <Plus size={14} color={colors.green} />
        </Pressable>
      </View>
    ) : (
      <Pressable
        onPress={() => change(p, 1)}
        style={[styles.addBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text style={[styles.addBtnText, { color: colors.green }]}>{t('addBtn')}</Text>
      </Pressable>
    );

  const statusLabel = (s) =>
    s === 'Completed' ? t('statusCompleted') : s === 'Ready at Hub' ? t('statusReady') : t('statusConfirmed');

  const showBasketLoader = !dataReady || !minSplashDone;

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <BasketLoader visible={showBasketLoader} />
      <WelcomeModal visible={!showBasketLoader && showWelcome} user={user} onClose={onDismissWelcome} />

      <Header
        user={user}
        onHubPress={() => setSheet('hubs')}
        onLogout={onLogout}
        rightExtra={
          <Pressable
            onPress={() => setSheet('cart')}
            style={[styles.cartNavBtn, { backgroundColor: colors.green }]}
          >
            <ShoppingBag size={14} color="#fff" />
            {lines.length > 0 && <Text style={styles.cartNavCount}>{lines.length}</Text>}
          </Pressable>
        }
      />

      {/* Market / My Orders Tabs */}
      <View style={[styles.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => setTab('market')}
          style={[
            styles.tabBtn,
            { backgroundColor: tab === 'market' ? colors.ink : colors.surfaceAlt },
          ]}
        >
          <Store size={15} color={tab === 'market' ? colors.card : colors.ink} />
          <Text style={[styles.tabText, { color: tab === 'market' ? colors.card : colors.ink }]}>
            {t('market')} ({products.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('orders')}
          style={[
            styles.tabBtn,
            { backgroundColor: tab === 'orders' ? colors.ink : colors.surfaceAlt },
          ]}
        >
          <ClipboardList size={15} color={tab === 'orders' ? colors.card : colors.ink} />
          <Text style={[styles.tabText, { color: tab === 'orders' ? colors.card : colors.ink }]}>
            {t('myOrders')} ({myOrders.length})
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, lines.length > 0 && tab === 'market' && { paddingBottom: 92 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchMarket();
            }}
          />
        }
      >
        {tab === 'market' ? (
          <>
            {/* Search & Regional Hub Network */}
            <View style={styles.searchRow}>
              <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Search size={17} color={colors.muted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t('search')}
                  placeholderTextColor={colors.muted}
                  style={[styles.searchInput, { color: colors.ink }]}
                />
              </View>
              <Pressable
                onPress={() => setSheet('hubs')}
                style={[styles.hubInfoBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Compass size={17} color={colors.orange} />
              </Pressable>
            </View>

            {/* Editorial Banner */}
            <View style={styles.promoBanner}>
              <View style={styles.promoCopy}>
                <Text style={styles.promoKicker}>{t('heritageTag')}</Text>
                <Text style={styles.promoTitle}>{t('fresh')}</Text>
                <Text style={styles.promoSub}>{t('b2')}</Text>
              </View>
              <TempleGopuramSvg width={78} height={62} />
            </View>

            {/* Circular Produce Photo Rail */}
            <Text style={[styles.sectionHeading, { color: colors.ink }]}>{t('whatsOnMind')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
              {ITEMS.map(([ta, en, imgAsset]) => {
                const active = cat === ta;
                return (
                  <Pressable
                    key={en}
                    onPress={() => setCat(active ? 'all' : ta)}
                    style={styles.railItem}
                  >
                    <View
                      style={[
                        styles.railCircle,
                        { borderColor: active ? colors.orange : colors.border, backgroundColor: colors.card },
                      ]}
                    >
                      <Image source={imgAsset} style={styles.railImg} />
                    </View>
                    <Text style={[styles.railLabel, { color: active ? colors.orange : colors.ink }]} numberOfLines={2}>
                      {lang === 'ta' ? ta : en}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Strict Regional Hub Filter Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              <Pressable
                onPress={() => setHubFilter('all')}
                style={[
                  styles.chip,
                  { backgroundColor: hubFilter === 'all' ? colors.ink : colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: hubFilter === 'all' ? colors.card : colors.ink }}>
                  {t('allNearby')}
                </Text>
              </Pressable>
              {nearbyHubDetails.map((h) => (
                <Pressable
                  key={h.code}
                  onPress={() => setHubFilter(h.code)}
                  style={[
                    styles.chip,
                    { backgroundColor: hubFilter === h.code ? colors.ink : colors.card, borderColor: colors.border },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: hubFilter === h.code ? colors.card : colors.ink }}>
                    {h.code === user.hubNumber ? `${t('myHubOnly')} (${h.code})` : h.code}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Category & Sort Pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c.key}
                  onPress={() => setCat(c.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: cat === c.key ? colors.alertBg : colors.card,
                      borderColor: cat === c.key ? colors.orange : colors.border,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: cat === c.key ? colors.orangeDark : colors.ink }}>
                    {t(c.key)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {[
                ['recommended', t('sortRecommended')],
                ['price_asc', t('sortPriceLow')],
                ['price_desc', t('sortPriceHigh')],
                ['discount', t('sortDiscount')],
              ].map(([id, label]) => (
                <Pressable
                  key={id}
                  onPress={() => setSortBy(id)}
                  style={[
                    styles.sortChip,
                    {
                      backgroundColor: sortBy === id ? colors.greenSoft : colors.surfaceAlt,
                      borderColor: sortBy === id ? colors.green : colors.border,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: sortBy === id ? colors.greenDark : colors.muted }}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {errorMsg ? (
              <View style={[styles.emptyBox, { backgroundColor: colors.alertBg, borderColor: colors.alertBorder }]}>
                <Text style={{ color: colors.alertText, fontWeight: '700' }}>{errorMsg}</Text>
              </View>
            ) : null}

            <Text style={[styles.sectionHeading, { color: colors.ink, marginTop: 8 }]}>
              {t('market')} ({shown.length})
            </Text>

            {!shown.length ? (
              <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ color: colors.muted, fontWeight: '600' }}>{t('empty')}</Text>
              </View>
            ) : (
              shown.map((p) => {
                const isOwn = p.hub_code === user.hubNumber;
                return (
                  <ProductCard
                    key={p.product_id}
                    p={p}
                    onFarmerPress={openFarmer}
                    action={renderAddBtn(p)}
                    badge={
                      <View style={[styles.hubBadge, { backgroundColor: isOwn ? colors.green : colors.orange }]}>
                        <MapPin size={10} color="#fff" />
                        <Text style={styles.hubBadgeText}>
                          {p.hub_code}
                          {!isOwn && p.distance_km ? ` · ${p.distance_km} ${t('kmAway')}` : ''}
                        </Text>
                      </View>
                    }
                  >
                    <View style={styles.cardBottomRow}>
                      <Text style={{ fontSize: 11, color: colors.muted, fontWeight: '600' }}>
                        {isOwn ? t('near') : t('far')} · {lang === 'ta' ? p.hub_name_ta : p.hub_name_en}
                      </Text>
                      <Pressable onPress={() => openFarmer(p.farmer_id)} style={styles.contactInline}>
                        <PhoneCall size={12} color={colors.greenDark} />
                        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.greenDark }}>
                          {t('contactFarmer')}
                        </Text>
                      </Pressable>
                    </View>
                  </ProductCard>
                );
              })
            )}
          </>
        ) : (
          /* MY ORDERS TAB */
          <View style={styles.ordersWrap}>
            {!myOrders.length ? (
              <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={{ color: colors.muted, fontWeight: '600' }}>{t('noOrders')}</Text>
                <Pressable onPress={() => setTab('market')} style={[styles.ctaSmall, { backgroundColor: colors.orange }]}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{t('startShopping')}</Text>
                </Pressable>
              </View>
            ) : (
              myOrders.map((o) => (
                <View key={o.order_id} style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.orderHead}>
                    <View>
                      <Text style={[styles.orderId, { color: colors.ink }]}>{o.order_id}</Text>
                      <Text style={{ fontSize: 11, color: colors.muted }}>
                        {new Date(o.createdAt).toLocaleDateString()} · {t('pickupAt')}: {o.pickup_hub}
                      </Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: colors.greenSoft }]}>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: colors.greenDark }}>
                        {statusLabel(o.status)}
                      </Text>
                    </View>
                  </View>

                  {o.items.map((it, idx) => (
                    <View key={idx} style={[styles.orderItemRow, { backgroundColor: colors.surface }]}>
                      <Image source={imageSourceFor(it)} style={styles.orderItemImg} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 13, fontWeight: '700', color: colors.ink }}>{itemName(it, lang)}</Text>
                        <Text style={{ fontSize: 11, color: colors.muted }}>
                          {it.qty_kg} {t('kg')} × ₹{it.unit_price} · {it.farmer_name}
                        </Text>
                      </View>
                      {it.farmer_phone ? (
                        <Pressable
                          onPress={() => Linking.openURL(`tel:${it.farmer_phone}`)}
                          style={[styles.callMiniBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                        >
                          <Phone size={12} color={colors.greenDark} />
                        </Pressable>
                      ) : null}
                      <Text style={{ fontSize: 13, fontWeight: '800', color: colors.ink }}>₹{it.subtotal.toFixed(0)}</Text>
                    </View>
                  ))}

                  <View style={[styles.orderFoot, { borderTopColor: colors.border }]}>
                    <Text style={{ fontSize: 11, color: colors.muted }}>{o.payment?.payment_id}</Text>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: colors.greenDark }}>
                      {t('total')}: ₹{o.total.toFixed(2)}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Floating Swiggy Bottom Cart Bar */}
      {lines.length > 0 && !sheet && tab === 'market' && (
        <View style={styles.floatingWrap}>
          <Pressable
            onPress={() => setSheet('cart')}
            style={[styles.floatingBar, { backgroundColor: colors.green }]}
          >
            <View>
              <Text style={styles.floatingTitle}>
                {lines.length} {lines.length === 1 ? t('itemLabel') : t('itemsLabel')} · {totalQty} {t('kg')} · ₹{total.toFixed(0)}
              </Text>
              <Text style={styles.floatingSub}>
                {t('pickupAt')}: {user.hubNumber}
              </Text>
            </View>
            <View style={styles.floatingCta}>
              <Text style={styles.floatingCtaText}>{t('viewCart')}</Text>
              <ArrowRight size={15} color="#fff" />
            </View>
          </Pressable>
        </View>
      )}

      {/* Cart / Hubs / Farmer Contact Modal */}
      <Modal visible={Boolean(sheet)} transparent animationType="slide" onRequestClose={() => setSheet(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHead}>
              <Text style={[styles.modalTitle, { color: colors.ink }]}>
                {sheet === 'cart' ? t('cart') : sheet === 'hubs' ? t('hubNetwork') : sheet?.name}
              </Text>
              <Pressable onPress={() => setSheet(null)} style={[styles.closeBtn, { backgroundColor: colors.surfaceAlt }]}>
                <X size={18} color={colors.ink} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 420 }}>
              {sheet === 'cart' && (
                <View style={{ gap: 10 }}>
                  {!lines.length ? (
                    <Text style={{ color: colors.muted, textAlign: 'center', paddingVertical: 20 }}>{t('empty')}</Text>
                  ) : (
                    lines.map(({ p, qty }) => (
                      <View key={p.product_id} style={[styles.cartRow, { backgroundColor: colors.surface }]}>
                        <Image source={imageSourceFor(p)} style={styles.cartImg} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontWeight: '700', color: colors.ink }}>{itemName(p, lang)}</Text>
                          <Text style={{ fontSize: 12, color: colors.muted }}>
                            ₹{(priceOf(p) * qty).toFixed(2)} · {p.hub_code}
                          </Text>
                        </View>
                        {renderAddBtn(p)}
                      </View>
                    ))
                  )}
                </View>
              )}

              {sheet === 'hubs' && (
                <View style={{ gap: 10 }}>
                  <View style={[styles.policyCard, { backgroundColor: colors.alertBg, borderColor: colors.alertBorder }]}>
                    <Info size={16} color={colors.orangeDark} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '800', color: colors.alertText, fontSize: 13 }}>{t('hubPolicyTitle')}</Text>
                      <Text style={{ color: colors.alertText, fontSize: 12, marginTop: 2 }}>{t('hubPolicyDesc')}</Text>
                    </View>
                  </View>
                  <Text style={{ fontWeight: '800', color: colors.ink }}>{t('activeZones')}</Text>
                  {nearbyHubDetails.map((h) => (
                    <View
                      key={h.code}
                      style={[
                        styles.hubRow,
                        {
                          backgroundColor: h.code === user.hubNumber ? colors.greenSoft : colors.surface,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View>
                        <Text style={{ fontWeight: '800', color: colors.ink }}>{h.code}</Text>
                        <Text style={{ fontSize: 12, color: colors.muted }}>
                          {lang === 'ta' ? h.name_ta : h.name_en}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: colors.greenDark }}>
                        {h.code === user.hubNumber ? t('near') : t('far')}
                      </Text>
                    </View>
                  ))}
                  <Text style={{ fontWeight: '800', color: colors.muted, marginTop: 6 }}>{t('excludedSample')}</Text>
                  {distantSampleHubs.map((h) => (
                    <View key={h.code} style={[styles.hubRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, opacity: 0.65 }]}>
                      <View>
                        <Text style={{ fontWeight: '700', color: colors.ink }}>{h.code}</Text>
                        <Text style={{ fontSize: 12, color: colors.muted }}>
                          {lang === 'ta' ? h.name_ta : h.name_en}
                        </Text>
                      </View>
                      <Text style={{ color: colors.muted }}>—</Text>
                    </View>
                  ))}
                </View>
              )}

              {sheet && sheet !== 'cart' && sheet !== 'hubs' && (
                <View style={{ gap: 10 }}>
                  <View style={[styles.farmerMeta, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={{ fontWeight: '800', color: colors.ink }}>
                      {sheet.village} · {t('hub')} {sheet.hubNumber}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.muted }}>
                      {lang === 'ta' ? sheet.hub_name_ta : sheet.hub_name_en} · {t('since')}{' '}
                      {new Date(sheet.since).toLocaleDateString()}
                    </Text>
                  </View>

                  {sheet.phone ? (
                    <View style={[styles.contactBox, { backgroundColor: colors.greenSoft, borderColor: colors.green }]}>
                      <Text style={{ fontWeight: '800', color: colors.greenDark }}>
                        {t('farmerPhoneLabel')}: +91 {sheet.phone}
                      </Text>
                      <View style={styles.contactBtns}>
                        <Pressable
                          onPress={() => Linking.openURL(`tel:${sheet.phone}`)}
                          style={[styles.contactCta, { backgroundColor: colors.green }]}
                        >
                          <Phone size={14} color="#fff" />
                          <Text style={styles.contactCtaText}>{t('callFarmer')}</Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            Linking.openURL(
                              `https://wa.me/91${sheet.phone}?text=${encodeURIComponent(
                                `Vanakkam ${sheet.name}, saw your produce on Uzhavan (${sheet.hubNumber}).`
                              )}`
                            )
                          }
                          style={[styles.contactCta, { backgroundColor: colors.ink }]}
                        >
                          <MessageCircle size={14} color={colors.card} />
                          <Text style={[styles.contactCtaText, { color: colors.card }]}>{t('whatsappFarmer')}</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  <Text style={{ fontWeight: '800', color: colors.ink }}>{t('items')}</Text>
                  {(sheet.products || []).map((p) => (
                    <View key={p.product_id} style={[styles.cartRow, { backgroundColor: colors.surface }]}>
                      <Image source={imageSourceFor(p)} style={styles.cartImg} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: '700', color: colors.ink }}>{itemName(p, lang)}</Text>
                        <Text style={{ fontSize: 12, color: colors.muted }}>
                          ₹{priceOf(p)} / {t('kg')}
                        </Text>
                      </View>
                      {renderAddBtn(p)}
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>

            {sheet === 'cart' && lines.length > 0 && (
              <View style={[styles.cartFooter, { borderTopColor: colors.border }]}>
                <View style={styles.billRow}>
                  <Text style={{ color: colors.muted }}>{t('pickupFee')}</Text>
                  <Text style={{ color: colors.greenDark, fontWeight: '800' }}>{t('free')}</Text>
                </View>
                <View style={styles.billRow}>
                  <Text style={{ fontWeight: '800', fontSize: 16, color: colors.ink }}>{t('total')}</Text>
                  <Text style={{ fontWeight: '900', fontSize: 18, color: colors.ink }}>₹{total.toFixed(2)}</Text>
                </View>
                <Pressable
                  onPress={() => {
                    setSheet(null);
                    onOpenPayment(lines);
                  }}
                  style={[styles.checkoutBtn, { backgroundColor: colors.green }]}
                >
                  <Text style={styles.checkoutText}>{t('checkout')}</Text>
                  <ArrowRight size={17} color="#fff" />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  cartNavBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999 },
  cartNavCount: { color: '#fff', fontSize: 12, fontWeight: '800' },
  tabBar: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1 },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9, borderRadius: 10 },
  tabText: { fontSize: 13, fontWeight: '800' },
  scroll: { padding: 14, paddingBottom: 40, gap: 12 },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 44, borderRadius: 12, borderWidth: 1 },
  searchInput: { flex: 1, fontSize: 14 },
  hubInfoBtn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  promoBanner: { backgroundColor: '#282c3f', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  promoCopy: { flex: 1, gap: 4 },
  promoKicker: { color: '#f8b46d', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  promoTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  promoSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12 },
  sectionHeading: { fontSize: 16, fontWeight: '800' },
  rail: { gap: 12, paddingVertical: 4 },
  railItem: { width: 76, alignItems: 'center', gap: 5 },
  railCircle: { width: 66, height: 66, borderRadius: 33, borderWidth: 2, overflow: 'hidden' },
  railImg: { width: '100%', height: '100%' },
  railLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  chipRow: { gap: 8, paddingVertical: 2 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  sortChip: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  hubBadge: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  hubBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  cardBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  contactInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addBtn: { minWidth: 78, height: 34, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { fontSize: 13, fontWeight: '900' },
  stepper: { minWidth: 84, height: 34, borderRadius: 8, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepBtn: { width: 28, height: 32, alignItems: 'center', justifyContent: 'center' },
  stepQty: { fontSize: 13, fontWeight: '900' },
  emptyBox: { padding: 24, borderRadius: 14, borderWidth: 1, alignItems: 'center', gap: 10 },
  ctaSmall: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  ordersWrap: { gap: 12 },
  orderCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  orderHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  orderId: { fontSize: 14, fontWeight: '800' },
  statusPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  orderItemRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 10 },
  orderItemImg: { width: 40, height: 40, borderRadius: 8 },
  callMiniBtn: { width: 30, height: 30, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  orderFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTopWidth: 1 },
  floatingWrap: { position: 'absolute', bottom: 12, left: 12, right: 12 },
  floatingBar: { borderRadius: 14, padding: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', elevation: 6 },
  floatingTitle: { color: '#fff', fontSize: 13, fontWeight: '800' },
  floatingSub: { color: 'rgba(255,255,255,0.88)', fontSize: 11 },
  floatingCta: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 8 },
  floatingCtaText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, borderWidth: 1, padding: 18, gap: 12 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cartRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10 },
  cartImg: { width: 46, height: 46, borderRadius: 8 },
  cartFooter: { borderTopWidth: 1, paddingTop: 12, gap: 8 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between' },
  checkoutBtn: { minHeight: 46, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 },
  checkoutText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  policyCard: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  hubRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 10, borderWidth: 1 },
  farmerMeta: { padding: 12, borderRadius: 10, borderWidth: 1, gap: 2 },
  contactBox: { padding: 12, borderRadius: 12, borderWidth: 1, gap: 8 },
  contactBtns: { flexDirection: 'row', gap: 8 },
  contactCta: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9, borderRadius: 9 },
  contactCtaText: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
