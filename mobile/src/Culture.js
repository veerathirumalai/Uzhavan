import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Rect, Stop, Line } from 'react-native-svg';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useApp } from './i18n';

const SCRIPTURES = [
  {
    source_ta: 'திருக்குறள் 1033 • உழவு',
    source_en: 'Thirukkural 1033 • On Farming',
    ta: 'உழுதுண்டு வாழ்வாரே வாழ்வார்மற் றெல்லாம்\nதொழுதுண்டு பின்செல் பவர்.',
    meaning_ta: 'உழவு செய்து உண்டு வாழ்பவரே உரிமையோடு வாழ்பவர்.',
    meaning_en: 'Those who farm the earth and live by their harvest truly live in independence.',
  },
  {
    source_ta: 'திருக்குறள் 1031 • உழவு',
    source_en: 'Thirukkural 1031 • On Farming',
    ta: 'சுழன்றும்ஏர்ப் பின்னது உலகம் அதனால்\nஉழந்தும் உழவே தலை.',
    meaning_ta: 'உலகம் ஏரின் பின்னாலேயே சுழல்கிறது; உழவே தலையாய தொழில்.',
    meaning_en: 'The world turns behind the plough; therefore farming stands foremost.',
  },
  {
    source_ta: 'திருக்குறள் 1032 • உழவு',
    source_en: 'Thirukkural 1032 • On Farming',
    ta: 'உழுவார் உலகத்தார்க்கு ஆணிஅஃ தாற்றாது\nஎழுவாரை எல்லாம் பொறுத்து.',
    meaning_ta: 'உழவர் உலகத்திற்கு அச்சாணி ஆவர்.',
    meaning_en: 'Farmers are the linchpin of the entire world.',
  },
  {
    source_ta: 'ஔவையார் • வேளாண் வாழ்த்து',
    source_en: 'Avvaiyar • Blessing of Prosperity',
    ta: 'வரப்புயர நீர் உயரும்; நீர் உயர நெல் உயரும்;\nநெல் உயரக் குடி உயரும்; குடி உயரக் கோன் உயரும்.',
    meaning_ta: 'வரப்பு உயர்ந்தால் நீர் தேங்கி நெல் வளரும்; மக்கள் வாழ்வும் உயரும்.',
    meaning_en: 'When field bunds rise, water gathers and the whole community prospers.',
  },
];

export function TempleDancerSvg({ flip = false, size = 48 }) {
  return (
    <Svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 160 200"
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      <Defs>
        <LinearGradient id="bronze" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#c88a1e" />
          <Stop offset="100%" stopColor="#6c4214" />
        </LinearGradient>
      </Defs>
      <Path d="M26,164 A56,64 0 1,1 134,164" fill="none" stroke="#c88a1e" strokeWidth="4" opacity="0.45" />
      <Path d="M70,46 Q80,28 90,46 Z" fill="url(#bronze)" />
      <Circle cx="94" cy="54" r="6" fill="url(#bronze)" />
      <Circle cx="80" cy="55" r="10" fill="url(#bronze)" />
      <Path d="M72,72 Q52,78 42,60 L34,48" fill="none" stroke="url(#bronze)" strokeWidth="6" strokeLinecap="round" />
      <Path d="M88,72 Q110,76 118,90 L102,96" fill="none" stroke="url(#bronze)" strokeWidth="6" strokeLinecap="round" />
      <Path d="M71,69 L89,69 L85,99 L75,99 Z" fill="url(#bronze)" />
      <Path d="M74,99 L86,99 L106,130 L80,120 L54,130 Z" fill="url(#bronze)" />
      <Path d="M72,106 L50,128 L66,154" fill="none" stroke="url(#bronze)" strokeWidth="7" strokeLinecap="round" />
      <Path d="M88,106 L110,128 L94,154" fill="none" stroke="url(#bronze)" strokeWidth="7" strokeLinecap="round" />
      <Path d="M36,164 Q80,154 124,164 L132,176 H28 Z" fill="url(#bronze)" />
      <Rect x="22" y="176" width="116" height="9" rx="4" fill="#5c3810" />
    </Svg>
  );
}

export function TempleGopuramSvg({ width = 88, height = 68 }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 180 140">
      <Circle cx="72" cy="14" r="2.8" fill="#d4a359" />
      <Circle cx="90" cy="9" r="3.2" fill="#d4a359" />
      <Circle cx="108" cy="14" r="2.8" fill="#d4a359" />
      <Path d="M58,36 Q90,15 122,36 Z" fill="none" stroke="#d4a359" strokeWidth="2.2" />
      <Polygon points="48,54 56,36 124,36 132,54" fill="rgba(212,163,89,0.14)" stroke="#d4a359" strokeWidth="1.6" />
      <Polygon points="38,74 46,54 134,54 142,74" fill="rgba(212,163,89,0.14)" stroke="#d4a359" strokeWidth="1.6" />
      <Polygon points="28,96 36,74 144,74 152,96" fill="rgba(212,163,89,0.16)" stroke="#d4a359" strokeWidth="1.6" />
      <Rect x="20" y="96" width="140" height="36" rx="2" fill="rgba(212,163,89,0.18)" stroke="#d4a359" strokeWidth="1.6" />
      <Path d="M74,132 V106 Q90,94 106,106 V132 Z" fill="none" stroke="#d4a359" strokeWidth="1.8" />
      <Line x1="40" y1="98" x2="40" y2="130" stroke="#d4a359" strokeWidth="1.5" opacity="0.6" />
      <Line x1="140" y1="98" x2="140" y2="130" stroke="#d4a359" strokeWidth="1.5" opacity="0.6" />
    </Svg>
  );
}

export default function Kural({ compact = false }) {
  const { lang, colors } = useApp();
  const [idx, setIdx] = useState(0);
  const v = SCRIPTURES[idx];
  const step = (d) => setIdx((old) => (old + d + SCRIPTURES.length) % SCRIPTURES.length);

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.scriptureBg, borderColor: colors.scriptureBorder },
        ]}
      >
        <View style={styles.metaRow}>
          <View style={styles.badgeRow}>
            <BookOpen size={12} color={colors.bronze} />
            <Text style={[styles.sourceText, { color: colors.bronze }]}>
              {lang === 'ta' ? v.source_ta : v.source_en}
            </Text>
          </View>
          <View style={styles.navRow}>
            <Pressable
              onPress={() => step(-1)}
              style={[styles.navBtn, { backgroundColor: colors.card, borderColor: colors.scriptureBorder }]}
            >
              <ChevronLeft size={13} color={colors.bronze} />
            </Pressable>
            <Text style={[styles.counter, { color: colors.muted }]}>
              {idx + 1}/{SCRIPTURES.length}
            </Text>
            <Pressable
              onPress={() => step(1)}
              style={[styles.navBtn, { backgroundColor: colors.card, borderColor: colors.scriptureBorder }]}
            >
              <ChevronRight size={13} color={colors.bronze} />
            </Pressable>
          </View>
        </View>

        <View style={styles.verseContent}>
          <TempleDancerSvg size={38} />
          <View style={styles.verseCenter}>
            <Text style={[styles.verseTa, { color: colors.kumkum }]}>{v.ta}</Text>
            <Text style={[styles.meaning, { color: colors.muted }]}>
              {lang === 'ta' ? v.meaning_ta : v.meaning_en}
            </Text>
          </View>
          <TempleDancerSvg flip size={38} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  wrapCompact: {
    paddingBottom: 4,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sourceText: {
    fontSize: 11,
    fontWeight: '700',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counter: {
    fontSize: 11,
    fontWeight: '600',
  },
  verseContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verseCenter: {
    flex: 1,
    alignItems: 'center',
  },
  verseTa: {
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
  meaning: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 3,
  },
});
