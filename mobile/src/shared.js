import React from 'react';
import { Image, NativeModules, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Calendar, ChevronDown, LogOut, MapPin, Sprout, User } from 'lucide-react-native';
import { LangToggle, ThemeToggle, useApp } from './i18n';
import Kural from './Culture';

export const DEFAULT_API = Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';
export const LOGO_IMG = require('../assets/logo.jpg');

function getMetroHostIp() {
  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL || '';
    const match = scriptURL.match(/^https?:\/\/([^/:]+):/);
    const host = match?.[1];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:5000`;
    }
  } catch {
    // ignore
  }
  return null;
}

export async function getApiBase() {
  try {
    const saved = await AsyncStorage.getItem('uzhavan_api_url');
    if (saved) return saved;
    return getMetroHostIp() || DEFAULT_API;
  } catch {
    return DEFAULT_API;
  }
}

export async function resolveWorkingApiBase() {
  const saved = await AsyncStorage.getItem('uzhavan_api_url').catch(() => null);
  const metro = getMetroHostIp();
  const candidates = [...new Set([saved, metro, 'http://10.0.2.2:5000', 'http://localhost:5000'].filter(Boolean))];

  for (const url of candidates) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 1800);
      const r = await fetch(`${url}/api/hubs`, { signal: controller.signal });
      clearTimeout(id);
      if (r.ok) {
        await AsyncStorage.setItem('uzhavan_api_url', url);
        return url;
      }
    } catch {
      // try next candidate
    }
  }
  return saved || metro || DEFAULT_API;
}

export async function setApiBase(url) {
  await AsyncStorage.setItem('uzhavan_api_url', String(url || '').trim() || DEFAULT_API);
}

// [Tamil, English, localAsset, categoryKey, dbCategoryValue]
export const ITEMS = [
  ['தக்காளி', 'Tomato', require('../assets/produce/tomato.jpg'), 'veg', 'காய்கறிகள்'],
  ['சின்ன வெங்காயம்', 'Small Onion', require('../assets/produce/small-onion.jpg'), 'veg', 'காய்கறிகள்'],
  ['கத்தரிக்காய்', 'Brinjal', require('../assets/produce/brinjal.jpg'), 'veg', 'காய்கறிகள்'],
  ['கேரட்', 'Carrot', require('../assets/produce/carrot.jpg'), 'veg', 'காய்கறிகள்'],
  ['உருளைக்கிழங்கு', 'Potato', require('../assets/produce/potato.jpg'), 'veg', 'காய்கறிகள்'],
  ['பச்சை மிளகாய்', 'Green Chilli', require('../assets/produce/green-chilli.jpg'), 'veg', 'காய்கறிகள்'],
  ['வெண்டைக்காய்', 'Okra (Ladies Finger)', require('../assets/produce/okra.jpg'), 'veg', 'காய்கறிகள்'],
  ['பீன்ஸ்', 'Green Beans', require('../assets/produce/beans.jpg'), 'veg', 'காய்கறிகள்'],
  ['பீட்ரூட்', 'Beetroot', require('../assets/produce/beetroot.jpg'), 'veg', 'காய்கறிகள்'],
  ['முட்டைகோஸ்', 'Cabbage', require('../assets/produce/cabbage.jpg'), 'veg', 'காய்கறிகள்'],
  ['காலிஃபிளவர்', 'Cauliflower', require('../assets/produce/cauliflower.jpg'), 'veg', 'காய்கறிகள்'],
  ['முள்ளங்கி', 'Radish', require('../assets/produce/radish.jpg'), 'veg', 'காய்கறிகள்'],
  ['பூசணிக்காய்', 'Pumpkin', require('../assets/produce/pumpkin.jpg'), 'veg', 'காய்கறிகள்'],
  ['வாழைப்பழம்', 'Banana', require('../assets/produce/banana.jpg'), 'fruit', 'பழங்கள்'],
  ['மாம்பழம்', 'Mango', require('../assets/produce/mango.jpg'), 'fruit', 'பழங்கள்'],
  ['தர்பூசணி', 'Watermelon', require('../assets/produce/watermelon.jpg'), 'fruit', 'பழங்கள்'],
  ['தேங்காய்', 'Coconut', require('../assets/produce/coconut.jpg'), 'fruit', 'பழங்கள்'],
  ['கொய்யா', 'Guava', require('../assets/produce/guava.jpg'), 'fruit', 'பழங்கள்'],
  ['பப்பாளி', 'Papaya', require('../assets/produce/papaya.jpg'), 'fruit', 'பழங்கள்'],
  ['மாதுளை', 'Pomegranate', require('../assets/produce/pomegranate.jpg'), 'fruit', 'பழங்கள்'],
  ['முருங்கைக்கீரை', 'Drumstick Greens', require('../assets/produce/drumstick-greens.jpg'), 'greens', 'கீரை & மூலிகை'],
  ['பாலக்கீரை', 'Spinach (Keerai)', require('../assets/produce/spinach.jpg'), 'greens', 'கீரை & மூலிகை'],
  ['மல்லி & கறிவேப்பிலை', 'Coriander & Curry Leaf', require('../assets/produce/coriander-curry.jpg'), 'greens', 'கீரை & மூலிகை'],
  ['பொன்னி அரிசி', 'Ponni Rice', require('../assets/produce/ponni-rice.jpg'), 'grain', 'தானியம் & சிறுதானியம்'],
  ['ராகி / கேழ்வரகு', 'Finger Millet (Ragi)', require('../assets/produce/ragi.jpg'), 'grain', 'தானியம் & சிறுதானியம்'],
];

const MIXED_VEG = require('../assets/produce/mixed-veg.jpg');

const KEYWORD_IMAGES = [
  [['தக்காளி', 'tomato'], ITEMS[0][2]],
  [['வெங்காயம்', 'onion', 'shallot'], ITEMS[1][2]],
  [['கத்தரி', 'brinjal', 'eggplant', 'aubergine'], ITEMS[2][2]],
  [['கேரட்', 'காரட்', 'carrot'], ITEMS[3][2]],
  [['உருளை', 'potato'], ITEMS[4][2]],
  [['மிளகாய்', 'chilli', 'chili', 'pepper'], ITEMS[5][2]],
  [['வெண்டை', 'okra', 'ladies finger', 'bhindi'], ITEMS[6][2]],
  [['பீன்ஸ்', 'bean'], ITEMS[7][2]],
  [['பீட்ரூட்', 'beet'], ITEMS[8][2]],
  [['முட்டைகோஸ்', 'கோஸ்', 'cabbage'], ITEMS[9][2]],
  [['காலிஃபிளவர்', 'cauliflower'], ITEMS[10][2]],
  [['முள்ளங்கி', 'radish'], ITEMS[11][2]],
  [['பூசணி', 'pumpkin'], ITEMS[12][2]],
  [['வாழை', 'banana', 'plantain'], ITEMS[13][2]],
  [['மாம்பழ', 'மாங்காய்', 'mango'], ITEMS[14][2]],
  [['தர்பூசணி', 'watermelon'], ITEMS[15][2]],
  [['தேங்காய்', 'coconut'], ITEMS[16][2]],
  [['கொய்யா', 'guava'], ITEMS[17][2]],
  [['பப்பாளி', 'papaya'], ITEMS[18][2]],
  [['மாதுளை', 'pomegranate'], ITEMS[19][2]],
  [['முருங்கை', 'moringa', 'drumstick'], ITEMS[20][2]],
  [['கீரை', 'spinach', 'palak', 'greens'], ITEMS[21][2]],
  [['மல்லி', 'கொத்தமல்லி', 'கறிவேப்பிலை', 'coriander', 'curry'], ITEMS[22][2]],
  [['அரிசி', 'நெல்', 'rice', 'ponni'], ITEMS[23][2]],
  [['ராகி', 'கேழ்வரகு', 'ragi', 'millet'], ITEMS[24][2]],
];

export const CATEGORIES = [
  { key: 'all', db: null },
  { key: 'veg', db: 'காய்கறிகள்' },
  { key: 'fruit', db: 'பழங்கள்' },
  { key: 'greens', db: 'கீரை & மூலிகை' },
  { key: 'grain', db: 'தானியம் & சிறுதானியம்' },
];

export function findItem(pOrName) {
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
}

export const catOf = (p) => {
  const raw = String(p?.category || '').trim().toLowerCase();
  if (raw.includes('பழ') || raw.includes('fruit')) return 'fruit';
  if (raw.includes('கீரை') || raw.includes('மூலிகை') || raw.includes('green')) return 'greens';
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

export const imageSourceFor = (p) => {
  if (p?.image) return { uri: p.image };
  const match = findItem(p);
  if (match) return match[2];

  const hay = `${p?.name_tamil || ''} ${p?.name_en || ''}`.toLowerCase();
  for (const [keywords, asset] of KEYWORD_IMAGES) {
    if (keywords.some((kw) => hay.includes(kw))) return asset;
  }

  const c = catOf(p || {});
  if (c === 'fruit') return ITEMS[14][2];
  if (c === 'greens') return ITEMS[21][2];
  if (c === 'grain') return ITEMS[23][2];
  return MIXED_VEG;
};

export const priceOf = (p) => Math.round(p.price_per_kg * (100 - (p.discount_percent || 0))) / 100;

export const harvestLabel = (dateValue, lang, t) => {
  const dt = new Date(dateValue || Date.now());
  if (Number.isNaN(dt.getTime())) return '';
  const today = new Date();
  const sToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const sHarv = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  const diff = Math.round((sToday - sHarv) / 86400000);
  if (diff === 0) return t('harvestToday');
  if (diff === 1) return t('harvestYesterday');
  if (diff > 1 && diff <= 7) return `${diff} ${t('harvestDaysAgo')}`;
  return dt.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function Header({ user, onHubPress, onLogout, showKural = true, rightExtra }) {
  const { colors, t } = useApp();

  return (
    <View>
      <View style={[styles.nav, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.navLeft}>
          <Image source={LOGO_IMG} style={styles.logo} />
          <View>
            <Text style={[styles.brandTitle, { color: colors.ink }]}>{t('app')}</Text>
            {onHubPress ? (
              <Pressable onPress={onHubPress} style={styles.locRow}>
                <MapPin size={13} color={colors.orange} />
                <Text style={[styles.locText, { color: colors.ink }]} numberOfLines={1}>
                  {user.village} · {user.hubNumber}
                </Text>
                <ChevronDown size={14} color={colors.orange} />
              </Pressable>
            ) : (
              <View style={styles.locRow}>
                <Sprout size={13} color={colors.orange} />
                <Text style={[styles.locText, { color: colors.muted }]} numberOfLines={1}>
                  {user.name} · {user.hubNumber}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.navRight}>
          {rightExtra}
          <ThemeToggle />
          <LangToggle />
          <Pressable
            onPress={onLogout}
            style={[styles.logoutBtn, { borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
          >
            <LogOut size={15} color={colors.ink} />
          </Pressable>
        </View>
      </View>
      <View style={[styles.hairline, { backgroundColor: colors.orange }]} />
      {showKural && <Kural compact />}
    </View>
  );
}

export function ProductCard({ p, badge, action, onFarmerPress, children }) {
  const { lang, colors, t } = useApp();
  const off = p.discount_percent || 0;
  const title = itemName(p, lang);
  const harvested = harvestLabel(p.harvest_date || p.createdAt, lang, t);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.mediaBox}>
        <Image source={imageSourceFor(p)} style={styles.mediaImg} resizeMode="cover" />
        {off > 0 && (
          <View style={styles.offerPill}>
            <Text style={styles.offerPillText}>
              {off}% {t('off')}
            </Text>
          </View>
        )}
        {badge}
      </View>

      <View style={styles.cardBody}>
        <View style={styles.titleRow}>
          <Text style={[styles.cardTitle, { color: colors.ink }]} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.vegDot}>
            <View style={styles.vegDotInner} />
          </View>
        </View>

        <View style={styles.metaLine}>
          <Text style={[styles.stockText, { color: colors.muted }]}>
            {p.stock_kg} {t('kg')} {t('inStock')}
          </Text>
          {harvested ? (
            <View style={[styles.harvestBadge, { backgroundColor: colors.greenSoft }]}>
              <Calendar size={10} color={colors.greenDark} />
              <Text style={[styles.harvestText, { color: colors.greenDark }]}>
                {t('harvestedOn')}: {harvested}
              </Text>
            </View>
          ) : null}
        </View>

        {onFarmerPress && p.farmer_name ? (
          <Pressable onPress={() => onFarmerPress(p.farmer_id)} style={styles.farmerRow}>
            <User size={12} color={colors.muted} />
            <Text style={[styles.farmerText, { color: colors.muted }]} numberOfLines={1}>
              {p.farmer_name} · {p.village}
            </Text>
          </Pressable>
        ) : null}

        <View style={styles.priceRow}>
          <View style={styles.priceStack}>
            <Text style={[styles.priceNow, { color: colors.ink }]}>
              ₹{priceOf(p)}
              <Text style={[styles.priceUnit, { color: colors.muted }]}>/{t('kg')}</Text>
            </Text>
            {off > 0 && <Text style={[styles.priceWas, { color: colors.muted }]}>₹{p.price_per_kg}</Text>}
          </View>
          {action}
        </View>

        {children ? <View style={[styles.extraBox, { borderTopColor: colors.border }]}>{children}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
  },
  brandTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  locText: {
    fontSize: 12,
    fontWeight: '600',
    maxWidth: 145,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoutBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hairline: {
    height: 2,
    opacity: 0.85,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  mediaBox: {
    position: 'relative',
    height: 165,
    backgroundColor: '#f2f3f5',
  },
  mediaImg: {
    width: '100%',
    height: '100%',
  },
  offerPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#256fef',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  offerPillText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  cardBody: {
    padding: 12,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
  },
  vegDot: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderColor: '#0f8a65',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0f8a65',
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
  },
  harvestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  harvestText: {
    fontSize: 11,
    fontWeight: '700',
  },
  farmerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  farmerText: {
    fontSize: 12,
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  priceStack: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  priceNow: {
    fontSize: 19,
    fontWeight: '800',
  },
  priceUnit: {
    fontSize: 12,
    fontWeight: '600',
  },
  priceWas: {
    fontSize: 13,
    textDecorationLine: 'line-through',
  },
  extraBox: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 8,
  },
});
