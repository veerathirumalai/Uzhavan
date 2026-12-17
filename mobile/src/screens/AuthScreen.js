import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowRight, CheckCircle2, MapPin, Server, ShoppingBasket, Smartphone, Sprout } from 'lucide-react-native';
import { LangToggle, ThemeToggle, useApp } from '../i18n';
import { DEFAULT_API, LOGO_IMG, resolveWorkingApiBase, setApiBase } from '../shared';
import Kural from '../Culture';

const GENDERS = ['male', 'female', 'other'];

export default function AuthScreen({ onAuthenticated }) {
  const { lang, colors, t } = useApp();
  const [mode, setMode] = useState('login'); // login | otp | register
  const [msg, setMsg] = useState(null); // [key, extra, tone]
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showApiBox, setShowApiBox] = useState(false);
  const [apiUrl, setApiUrl] = useState(DEFAULT_API);
  const [f, setF] = useState({
    role: 'consumer',
    name: '',
    age: '',
    gender: 'male',
    village: '',
    phone: '',
    otp: '',
  });

  useEffect(() => {
    resolveWorkingApiBase().then((url) => {
      setApiUrl(url);
      fetch(`${url}/api/hubs`)
        .then((r) => (r.ok ? r.json() : []))
        .then((list) => Array.isArray(list) && setHubs(list))
        .catch(() => {});
    });
  }, []);

  const matchedHub = useMemo(() => {
    const v = f.village.trim().toLowerCase();
    if (!v || !hubs.length) return null;
    return (
      hubs.find((h) => h.code.toLowerCase() === v) ||
      hubs.find((h) => h.places.some((p) => v.includes(p))) ||
      null
    );
  }, [f.village, hubs]);

  const go = (m) => {
    setMode(m);
    setMsg(null);
  };

  const saveServerUrl = async () => {
    await setApiBase(apiUrl);
    setShowApiBox(false);
    try {
      const r = await fetch(`${apiUrl}/api/hubs`);
      if (r.ok) setHubs(await r.json());
    } catch {
      // ignore until login
    }
  };

  const submit = async () => {
    setMsg(null);
    setLoading(true);
    try {
      const base = (await resolveWorkingApiBase()) || apiUrl.trim() || DEFAULT_API;
      setApiUrl(base);
      await setApiBase(base);

      if (mode === 'register') {
        const res = await fetch(`${base}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: f.role,
            name: f.name.trim(),
            age: Number(f.age),
            gender: f.gender,
            village: f.village.trim(),
            phone: f.phone.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          const key = res.status === 422 ? 'noHub' : res.status === 409 ? 'exists' : 'error';
          setMsg([key, null, 'error']);
          return;
        }
        setMode('login');
        setMsg(['registered', data.hubNumber, 'success']);
      } else if (mode === 'login') {
        const res = await fetch(`${base}/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: f.phone.trim() }),
        });
        if (!res.ok) {
          setMsg([res.status === 404 ? 'notFound' : 'error', null, 'error']);
          return;
        }
        go('otp');
      } else {
        const res = await fetch(`${base}/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: f.phone.trim(), otp: f.otp.trim() }),
        });
        const data = await res.json();
        if (!res.ok) {
          setMsg([res.status === 400 ? 'badOtp' : 'error', null, 'error']);
          return;
        }
        onAuthenticated(data, true);
      }
    } catch {
      setMsg(['error', null, 'error']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Top Bar Controls */}
        <View style={styles.topRow}>
          <Pressable
            onPress={() => setShowApiBox((v) => !v)}
            style={[styles.serverBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Server size={14} color={colors.muted} />
            <Text style={[styles.serverBtnText, { color: colors.muted }]}>API</Text>
          </Pressable>
          <View style={styles.controlsRight}>
            <ThemeToggle />
            <LangToggle />
          </View>
        </View>

        {showApiBox && (
          <View style={[styles.apiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.ink }]}>{t('serverUrlLabel')}</Text>
            <View style={styles.apiRow}>
              <TextInput
                value={apiUrl}
                onChangeText={setApiUrl}
                placeholder="http://10.0.2.2:5000"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                style={[styles.input, styles.flex, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
              />
              <Pressable onPress={saveServerUrl} style={[styles.saveApiBtn, { backgroundColor: colors.orange }]}>
                <Text style={styles.saveApiText}>{t('applyDiscount')}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Brand Showcase */}
        <View style={styles.brandBox}>
          <Image source={LOGO_IMG} style={styles.logo} />
          <Text style={[styles.appName, { color: colors.kumkum }]}>{t('app')}</Text>
          <Text style={[styles.tagline, { color: colors.muted }]}>{t('tagline')}</Text>
        </View>

        <Kural />

        {/* Auth Card */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderTopColor: colors.orange }]}>
          <View style={[styles.tabs, { backgroundColor: colors.surfaceAlt }]}>
            <Pressable
              onPress={() => go('login')}
              style={[styles.tabBtn, mode !== 'register' && { backgroundColor: colors.card }]}
            >
              <Text style={[styles.tabText, { color: mode !== 'register' ? colors.ink : colors.muted }]}>{t('login')}</Text>
            </Pressable>
            <Pressable
              onPress={() => go('register')}
              style={[styles.tabBtn, mode === 'register' && { backgroundColor: colors.card }]}
            >
              <Text style={[styles.tabText, { color: mode === 'register' ? colors.ink : colors.muted }]}>{t('register')}</Text>
            </Pressable>
          </View>

          {msg && (
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: msg[2] === 'success' ? colors.greenSoft : colors.alertBg,
                  borderColor: msg[2] === 'success' ? colors.green : colors.alertBorder,
                },
              ]}
            >
              <CheckCircle2 size={16} color={msg[2] === 'success' ? colors.greenDark : colors.alertText} />
              <Text style={[styles.bannerText, { color: msg[2] === 'success' ? colors.greenDark : colors.alertText }]}>
                {t(msg[0])} {msg[1] || ''}
              </Text>
            </View>
          )}

          {mode === 'register' && (
            <View style={styles.formGap}>
              <View style={styles.roleRow}>
                <Pressable
                  onPress={() => setF({ ...f, role: 'farmer' })}
                  style={[
                    styles.roleCard,
                    { backgroundColor: colors.surface, borderColor: f.role === 'farmer' ? colors.orange : colors.border },
                    f.role === 'farmer' && { backgroundColor: colors.alertBg },
                  ]}
                >
                  <Sprout size={20} color={f.role === 'farmer' ? colors.orangeDark : colors.muted} />
                  <Text style={[styles.roleTitle, { color: f.role === 'farmer' ? colors.orangeDark : colors.ink }]}>
                    {t('farmer')}
                  </Text>
                  <Text style={[styles.roleSub, { color: colors.muted }]}>{t('farmerSub')}</Text>
                </Pressable>

                <Pressable
                  onPress={() => setF({ ...f, role: 'consumer' })}
                  style={[
                    styles.roleCard,
                    { backgroundColor: colors.surface, borderColor: f.role === 'consumer' ? colors.orange : colors.border },
                    f.role === 'consumer' && { backgroundColor: colors.alertBg },
                  ]}
                >
                  <ShoppingBasket size={20} color={f.role === 'consumer' ? colors.orangeDark : colors.muted} />
                  <Text style={[styles.roleTitle, { color: f.role === 'consumer' ? colors.orangeDark : colors.ink }]}>
                    {t('consumer')}
                  </Text>
                  <Text style={[styles.roleSub, { color: colors.muted }]}>{t('consumerSub')}</Text>
                </Pressable>
              </View>

              <Text style={[styles.label, { color: colors.ink }]}>{t('name')}</Text>
              <TextInput
                value={f.name}
                onChangeText={(v) => setF({ ...f, name: v })}
                placeholder={lang === 'ta' ? 'எ.கா: முருகன்' : 'e.g. Murugan'}
                placeholderTextColor={colors.muted}
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
              />

              <View style={styles.twoCol}>
                <View style={styles.flex}>
                  <Text style={[styles.label, { color: colors.ink }]}>{t('age')}</Text>
                  <TextInput
                    value={f.age}
                    onChangeText={(v) => setF({ ...f, age: v })}
                    keyboardType="numeric"
                    placeholder="28"
                    placeholderTextColor={colors.muted}
                    style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
                  />
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.label, { color: colors.ink }]}>{t('gender')}</Text>
                  <View style={styles.genderRow}>
                    {GENDERS.map((g) => (
                      <Pressable
                        key={g}
                        onPress={() => setF({ ...f, gender: g })}
                        style={[
                          styles.genderPill,
                          { borderColor: f.gender === g ? colors.orange : colors.border, backgroundColor: colors.surface },
                          f.gender === g && { backgroundColor: colors.alertBg },
                        ]}
                      >
                        <Text style={{ fontSize: 11, fontWeight: '700', color: f.gender === g ? colors.orangeDark : colors.muted }}>
                          {t(g)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>

              <Text style={[styles.label, { color: colors.ink }]}>{t('village')}</Text>
              <TextInput
                value={f.village}
                onChangeText={(v) => setF({ ...f, village: v })}
                placeholder={t('villageHint')}
                placeholderTextColor={colors.muted}
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
              />

              {f.village.trim() ? (
                <View
                  style={[
                    styles.hubPreview,
                    {
                      backgroundColor: matchedHub ? colors.greenSoft : colors.alertBg,
                      borderColor: matchedHub ? colors.green : colors.alertBorder,
                    },
                  ]}
                >
                  <MapPin size={15} color={matchedHub ? colors.greenDark : colors.alertText} />
                  <Text style={[styles.hubPreviewText, { color: matchedHub ? colors.greenDark : colors.alertText }]}>
                    {matchedHub
                      ? `${t('assignedHub')}: ${matchedHub.code} (${lang === 'ta' ? matchedHub.name_ta : matchedHub.name_en})`
                      : t('hubNotCovered')}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {mode !== 'otp' ? (
            <View style={styles.formGap}>
              <Text style={[styles.label, { color: colors.ink }]}>{t('phone')}</Text>
              <View style={[styles.inputIconWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Smartphone size={17} color={colors.muted} />
                <TextInput
                  value={f.phone}
                  onChangeText={(v) => setF({ ...f, phone: v })}
                  keyboardType="phone-pad"
                  maxLength={10}
                  placeholder="9876543210"
                  placeholderTextColor={colors.muted}
                  style={[styles.inputPlain, { color: colors.ink }]}
                />
              </View>
            </View>
          ) : (
            <View style={styles.formGap}>
              <Text style={[styles.label, { color: colors.ink }]}>
                {t('otp')} ({f.phone})
              </Text>
              <TextInput
                value={f.otp}
                onChangeText={(v) => setF({ ...f, otp: v })}
                keyboardType="numeric"
                maxLength={6}
                placeholder="1234"
                placeholderTextColor={colors.muted}
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.ink }]}
              />
              <Text style={[styles.hint, { color: colors.muted }]}>{t('otpHint')}</Text>
            </View>
          )}

          <Pressable
            onPress={submit}
            disabled={loading}
            style={[styles.primaryBtn, { backgroundColor: colors.green }]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.primaryBtnText}>
                  {t(mode === 'register' ? 'register' : mode === 'otp' ? 'login' : 'sendOtp')}
                </Text>
                <ArrowRight size={17} color="#fff" />
              </>
            )}
          </Pressable>

          {mode === 'otp' && (
            <Pressable onPress={() => go('login')} style={styles.linkBtn}>
              <Text style={[styles.linkText, { color: colors.orangeDark }]}>{t('back')}</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingBottom: 36 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  serverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  serverBtnText: { fontSize: 12, fontWeight: '700' },
  controlsRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  apiCard: {
    marginHorizontal: 14,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  apiRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  saveApiBtn: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 10 },
  saveApiText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  brandBox: { alignItems: 'center', marginTop: 12, paddingHorizontal: 16 },
  logo: { width: 88, height: 88, borderRadius: 20, marginBottom: 8 },
  appName: { fontSize: 28, fontWeight: '800' },
  tagline: { fontSize: 13, textAlign: 'center', marginTop: 2 },
  card: {
    marginHorizontal: 14,
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderTopWidth: 4,
    padding: 16,
    gap: 12,
  },
  tabs: { flexDirection: 'row', borderRadius: 10, padding: 4, gap: 4 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  tabText: { fontSize: 14, fontWeight: '700' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  bannerText: { fontSize: 13, fontWeight: '600', flex: 1 },
  formGap: { gap: 8 },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  roleTitle: { fontSize: 14, fontWeight: '800' },
  roleSub: { fontSize: 11, textAlign: 'center' },
  label: { fontSize: 13, fontWeight: '700' },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  inputIconWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
    gap: 8,
  },
  inputPlain: { flex: 1, fontSize: 14, paddingVertical: 8 },
  twoCol: { flexDirection: 'row', gap: 10 },
  genderRow: { flexDirection: 'row', gap: 4, marginTop: 2 },
  genderPill: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  hubPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  hubPreviewText: { fontSize: 12, fontWeight: '700', flex: 1 },
  hint: { fontSize: 12 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 12,
    marginTop: 4,
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  linkBtn: { alignItems: 'center', paddingVertical: 6 },
  linkText: { fontSize: 13, fontWeight: '700', textDecorationLine: 'underline' },
});
