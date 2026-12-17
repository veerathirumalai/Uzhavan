import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Modal, StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, Path, Rect, Line } from 'react-native-svg';
import { useApp } from '../i18n';
import { ITEMS, LOGO_IMG } from '../shared';

const POP_ITEMS = [
  { img: ITEMS[0][2], tx: -92, ty: -115, rot: '-16deg', delay: 0 },
  { img: ITEMS[3][2], tx: 86, ty: -124, rot: '16deg', delay: 180 },
  { img: ITEMS[2][2], tx: -46, ty: -142, rot: '-10deg', delay: 360 },
  { img: ITEMS[14][2], tx: 46, ty: -138, rot: '12deg', delay: 540 },
  { img: ITEMS[1][2], tx: -112, ty: -82, rot: '-20deg', delay: 720 },
  { img: ITEMS[20][2], tx: 108, ty: -85, rot: '18deg', delay: 900 },
];

function PopThumb({ img, tx, ty, rot, delay }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim, delay]);

  const translateX = anim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, tx, tx * 1.1] });
  const translateY = anim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [14, ty, ty * 0.65] });
  const scale = anim.interpolate({ inputRange: [0, 0.25, 0.7, 1], outputRange: [0.2, 1.08, 1, 0.7] });
  const opacity = anim.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] });
  const rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', rot] });

  return (
    <Animated.View
      style={[
        styles.popThumb,
        {
          opacity,
          transform: [{ translateX }, { translateY }, { scale }, { rotate }],
        },
      ]}
    >
      <Image source={img} style={styles.popThumbImg} />
    </Animated.View>
  );
}

export default function BasketLoader({ visible }) {
  const { lang, colors } = useApp();
  const bounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: -8, duration: 420, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 4, duration: 420, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [visible, bounce]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <View style={[styles.backdrop, { backgroundColor: colors.bg }]}>
        <View style={styles.stage}>
          <View style={styles.popOrigin}>
            {POP_ITEMS.map((item, i) => (
              <PopThumb key={i} {...item} />
            ))}
          </View>

          <Animated.View style={{ transform: [{ translateY: bounce }] }}>
            <Svg width={170} height={122} viewBox="0 0 220 145">
              <Path d="M48,54 C48,12 172,12 172,54" fill="none" stroke="#78481d" strokeWidth="8" strokeLinecap="round" />
              <Ellipse cx="110" cy="56" rx="82" ry="15" fill="#3a210c" />
              <Path d="M28,56 L47,126 C50,136 170,136 173,126 L192,56 Z" fill="#c98e47" stroke="#6b3e17" strokeWidth="2.5" />
              <Path d="M36,78 Q110,90 184,78" fill="none" stroke="#f7e3c4" strokeWidth="2" opacity="0.5" />
              <Path d="M42,102 Q110,114 178,102" fill="none" stroke="#f7e3c4" strokeWidth="2" opacity="0.5" />
              <Line x1="74" y1="64" x2="82" y2="130" stroke="#6b3e17" strokeWidth="2.5" opacity="0.4" />
              <Line x1="110" y1="66" x2="110" y2="132" stroke="#6b3e17" strokeWidth="2.5" opacity="0.4" />
              <Line x1="146" y1="64" x2="138" y2="130" stroke="#6b3e17" strokeWidth="2.5" opacity="0.4" />
              <Rect x="22" y="48" width="176" height="15" rx="7.5" fill="#a86e33" stroke="#6b3e17" strokeWidth="2" />
            </Svg>
          </Animated.View>

          <Image source={LOGO_IMG} style={styles.logo} />
          <Text style={[styles.title, { color: colors.ink }]}>
            {lang === 'ta' ? 'உழவன் நேரடிச் சந்தை' : 'Uzhavan Fresh Market'}
          </Text>
          <Text style={[styles.sub, { color: colors.muted }]}>
            {lang === 'ta' ? 'புதிய விளைபொருட்கள் ஏற்றப்படுகின்றன...' : 'Unpacking fresh farm harvest...'}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stage: {
    alignItems: 'center',
    paddingTop: 120,
  },
  popOrigin: {
    position: 'absolute',
    top: 155,
    width: 0,
    height: 0,
    zIndex: 4,
  },
  popThumb: {
    position: 'absolute',
    left: -25,
    top: -25,
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#ffffff',
    backgroundColor: '#fff',
    elevation: 5,
  },
  popThumbImg: {
    width: '100%',
    height: '100%',
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginTop: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 8,
  },
  sub: {
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
});
