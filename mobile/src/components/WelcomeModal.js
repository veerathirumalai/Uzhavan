import React from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { BellRing, CheckCircle2, MapPin, PhoneCall, ShoppingBag, TrendingUp, X } from 'lucide-react-native';
import { useApp } from '../i18n';
import { LOGO_IMG } from '../shared';

export default function WelcomeModal({ visible, user, onClose }) {
  const { colors, t } = useApp();
  if (!visible || !user) return null;

  const isFarmer = user.role === 'farmer';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Pressable onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.surfaceAlt }]}>
            <X size={18} color={colors.ink} />
          </Pressable>

          <Image source={LOGO_IMG} style={styles.logo} />

          <View style={[styles.hubPill, { backgroundColor: colors.alertBg }]}>
            <MapPin size={12} color={colors.orangeDark} />
            <Text style={[styles.hubText, { color: colors.orangeDark }]}>
              {t('hub')} {user.hubNumber} · {user.village}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.kumkum }]}>
            {t('welcome')}, {user.name}
          </Text>
          <Text style={[styles.subtitle, { color: colors.ink }]}>
            {isFarmer ? t('welcomeFarmerTitle') : t('welcomeCustomerTitle')}
          </Text>
          <Text style={[styles.desc, { color: colors.muted }]}>
            {isFarmer ? t('welcomeFarmerDesc') : t('welcomeCustomerDesc')}
          </Text>

          <View style={styles.highlights}>
            {isFarmer ? (
              <>
                <View style={[styles.hlBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <BellRing size={16} color={colors.orange} />
                  <Text style={[styles.hlText, { color: colors.ink }]}>{t('lowStockBannerTitle')}</Text>
                </View>
                <View style={[styles.hlBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <ShoppingBag size={16} color={colors.orange} />
                  <Text style={[styles.hlText, { color: colors.ink }]}>{t('tabOrders')}</Text>
                </View>
                <View style={[styles.hlBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TrendingUp size={16} color={colors.orange} />
                  <Text style={[styles.hlText, { color: colors.ink }]}>{t('tabAnalytics')}</Text>
                </View>
              </>
            ) : (
              <>
                <View style={[styles.hlBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <ShoppingBag size={16} color={colors.orange} />
                  <Text style={[styles.hlText, { color: colors.ink }]}>{t('market')}</Text>
                </View>
                <View style={[styles.hlBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <PhoneCall size={16} color={colors.orange} />
                  <Text style={[styles.hlText, { color: colors.ink }]}>{t('contactFarmer')}</Text>
                </View>
                <View style={[styles.hlBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <CheckCircle2 size={16} color={colors.orange} />
                  <Text style={[styles.hlText, { color: colors.ink }]}>{t('rzpTitle')}</Text>
                </View>
              </>
            )}
          </View>

          <Pressable onPress={onClose} style={[styles.cta, { backgroundColor: colors.orange }]}>
            <Text style={styles.ctaText}>{isFarmer ? t('goToStore') : t('startShopping')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 17, 23, 0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 78,
    height: 78,
    borderRadius: 16,
    marginTop: 4,
  },
  hubPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  hubText: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  desc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  highlights: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginVertical: 4,
  },
  hlBox: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    gap: 4,
  },
  hlText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  cta: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
});
