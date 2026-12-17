import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AlertTriangle, ArrowLeft, Building2, CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Wallet } from 'lucide-react-native';
import { LangToggle, ThemeToggle, useApp } from '../i18n';
import { getApiBase, imageSourceFor, itemName, priceOf } from '../shared';

export default function RazorpayCheckoutScreen({ user, cartLines, onBack, onOrderComplete }) {
  const { lang, colors, t } = useApp();
  const total = useMemo(() => cartLines.reduce((sum, l) => sum + priceOf(l.p) * l.qty, 0), [cartLines]);

  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('success@razorpay');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('SBI');
  const [wallet, setWallet] = useState('PhonePe');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);

  const fillTestCard = () => {
    setCard({
      number: '4111 1111 1111 1111',
      expiry: '12/29',
      cvv: '123',
      name: user.name || 'Test Customer',
    });
  };

  const handlePay = async () => {
    setErrorMsg('');
    setProcessing(true);
    try {
      await new Promise((r) => setTimeout(r, 850));
      const base = await getApiBase();
      const paymentId = `pay_test_${Date.now().toString(36).toUpperCase()}`;
      const res = await fetch(`${base}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consumer_id: user.id,
          items: cartLines.map((l) => ({ product_id: l.p.product_id, qty: l.qty })),
          payment: { method: 'razorpay_test', payment_id: paymentId, mode: method },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || t('error'));
      setReceipt(data);
      onOrderComplete(data);
    } catch (err) {
      setErrorMsg(err.message || t('error'));
    } finally {
      setProcessing(false);
    }
  };

  const simulateFailure = async () => {
    setProcessing(true);
    setErrorMsg('');
    await new Promise((r) => setTimeout(r, 450));
    setProcessing(false);
    setErrorMsg(t('rzpFailedMsg'));
  };

  return (
    <ScrollView style={[styles.flex, { backgroundColor: colors.bg }]} contentContainerStyle={styles.scroll}>
      <View style={styles.topbar}>
        <Pressable onPress={onBack} style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ArrowLeft size={15} color={colors.ink} />
          <Text style={[styles.backText, { color: colors.ink }]}>{t('app')}</Text>
        </Pressable>
        <View style={styles.controls}>
          <ThemeToggle />
          <LangToggle />
        </View>
      </View>

      <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.rzpHeader}>
          <View style={styles.merchantRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>R</Text>
            </View>
            <View>
              <Text style={styles.merchantName}>{t('rzpMerchant')}</Text>
              <Text style={styles.merchantSub}>
                {user.name} · {user.hubNumber}
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.testBadge}>
              <Text style={styles.testBadgeText}>{t('rzpTestBadge')}</Text>
            </View>
            <Text style={styles.amountText}>₹{(receipt ? receipt.total : total).toFixed(2)}</Text>
          </View>
        </View>

        {receipt ? (
          <View style={styles.successBox}>
            <CheckCircle2 size={54} color={colors.green} />
            <Text style={[styles.successTitle, { color: colors.ink }]}>{t('orderSuccess')}</Text>
            <View style={[styles.receiptGrid, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.receiptRow, { color: colors.ink }]}>
                {t('orderRef')}: <Text style={{ fontWeight: '800' }}>{receipt.order_id}</Text>
              </Text>
              <Text style={[styles.receiptRow, { color: colors.ink }]}>
                {t('paymentRef')}: <Text style={{ fontWeight: '800' }}>{receipt.payment_id}</Text>
              </Text>
              <Text style={[styles.receiptRow, { color: colors.ink }]}>
                {t('pickupAt')}: <Text style={{ fontWeight: '800' }}>{receipt.pickup_hub}</Text>
              </Text>
              <Text style={[styles.receiptRow, { color: colors.greenDark }]}>
                {t('total')}: <Text style={{ fontWeight: '800' }}>₹{receipt.total.toFixed(2)}</Text>
              </Text>
            </View>
            <Pressable onPress={() => onBack('orders')} style={[styles.payBtn, { width: '100%' }]}>
              <Text style={styles.payBtnText}>{t('myOrders')}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.body}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>{t('rzpPayUsing')}</Text>
            <View style={styles.methodGrid}>
              {[
                ['upi', t('rzpUpi'), Smartphone],
                ['card', t('rzpCard'), CreditCard],
                ['netbanking', t('rzpNetbanking'), Building2],
                ['wallet', t('rzpWallet'), Wallet],
              ].map(([id, label, Icon]) => (
                <Pressable
                  key={id}
                  onPress={() => setMethod(id)}
                  style={[
                    styles.methodTab,
                    { backgroundColor: colors.surface, borderColor: method === id ? '#2b84ea' : colors.border },
                  ]}
                >
                  <Icon size={16} color={method === id ? '#2b84ea' : colors.muted} />
                  <Text style={[styles.methodText, { color: method === id ? '#2b84ea' : colors.muted }]}>{label}</Text>
                </Pressable>
              ))}
            </View>

            {method === 'upi' && (
              <View style={[styles.panelBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.fieldLabel, { color: colors.ink }]}>UPI ID (Test)</Text>
                <TextInput
                  value={upiId}
                  onChangeText={setUpiId}
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
                />
              </View>
            )}

            {method === 'card' && (
              <View style={[styles.panelBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.cardTop}>
                  <Text style={[styles.fieldLabel, { color: colors.ink }]}>Test Card</Text>
                  <Pressable onPress={fillTestCard}>
                    <Text style={{ color: '#2b84ea', fontWeight: '700', fontSize: 12 }}>{t('rzpFillTestCard')}</Text>
                  </Pressable>
                </View>
                <TextInput
                  placeholder="4111 1111 1111 1111"
                  placeholderTextColor={colors.muted}
                  value={card.number}
                  onChangeText={(v) => setCard({ ...card, number: v })}
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
                />
                <View style={styles.twoCol}>
                  <TextInput
                    placeholder="12/29"
                    placeholderTextColor={colors.muted}
                    value={card.expiry}
                    onChangeText={(v) => setCard({ ...card, expiry: v })}
                    style={[styles.input, styles.flex, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
                  />
                  <TextInput
                    placeholder="123"
                    placeholderTextColor={colors.muted}
                    value={card.cvv}
                    onChangeText={(v) => setCard({ ...card, cvv: v })}
                    style={[styles.input, styles.flex, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
                  />
                </View>
              </View>
            )}

            {method === 'netbanking' && (
              <View style={styles.bankGrid}>
                {['SBI', 'HDFC', 'ICICI', 'Axis', 'Indian Bank', 'IOB'].map((b) => (
                  <Pressable
                    key={b}
                    onPress={() => setBank(b)}
                    style={[
                      styles.bankBtn,
                      { backgroundColor: colors.surface, borderColor: bank === b ? '#2b84ea' : colors.border },
                    ]}
                  >
                    <Text style={{ color: bank === b ? '#2b84ea' : colors.ink, fontWeight: '700', fontSize: 12 }}>{b}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {method === 'wallet' && (
              <View style={styles.bankGrid}>
                {['PhonePe', 'Paytm', 'Amazon Pay', 'Freecharge'].map((w) => (
                  <Pressable
                    key={w}
                    onPress={() => setWallet(w)}
                    style={[
                      styles.bankBtn,
                      { backgroundColor: colors.surface, borderColor: wallet === w ? '#2b84ea' : colors.border },
                    ]}
                  >
                    <Text style={{ color: wallet === w ? '#2b84ea' : colors.ink, fontWeight: '700', fontSize: 12 }}>{w}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Items Summary */}
            <View style={[styles.summaryBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {cartLines.map(({ p, qty }) => (
                <View key={p.product_id} style={styles.itemRow}>
                  <Image source={imageSourceFor(p)} style={styles.itemImg} />
                  <Text style={[styles.itemName, { color: colors.ink }]} numberOfLines={1}>
                    {itemName(p, lang)} ({qty} {t('kg')})
                  </Text>
                  <Text style={[styles.itemSub, { color: colors.ink }]}>₹{(priceOf(p) * qty).toFixed(2)}</Text>
                </View>
              ))}
            </View>

            {errorMsg ? (
              <View style={[styles.errBanner, { backgroundColor: colors.alertBg, borderColor: colors.alertBorder }]}>
                <AlertTriangle size={16} color={colors.alertText} />
                <Text style={{ color: colors.alertText, fontWeight: '700', flex: 1, fontSize: 12 }}>{errorMsg}</Text>
              </View>
            ) : null}

            <Pressable onPress={handlePay} disabled={processing} style={styles.payBtn}>
              {processing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Lock size={15} color="#fff" />
                  <Text style={styles.payBtnText}>
                    {t('rzpPayNow')} ₹{total.toFixed(2)}
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={simulateFailure}
              disabled={processing}
              style={[styles.failBtn, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}
            >
              <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 13 }}>{t('rzpSimFail')}</Text>
            </Pressable>

            <View style={styles.secFoot}>
              <ShieldCheck size={14} color={colors.muted} />
              <Text style={{ color: colors.muted, fontSize: 11 }}>Secured by Razorpay Test Mode</Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 14, paddingBottom: 40 },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  backText: { fontSize: 13, fontWeight: '700' },
  controls: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  container: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  rzpHeader: { backgroundColor: '#072654', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  merchantRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: { width: 38, height: 38, borderRadius: 9, backgroundColor: '#2b84ea', alignItems: 'center', justifyContent: 'center' },
  logoMarkText: { color: '#fff', fontSize: 18, fontWeight: '900' },
  merchantName: { color: '#fff', fontSize: 15, fontWeight: '800' },
  merchantSub: { color: '#cbd5e1', fontSize: 12 },
  headerRight: { alignItems: 'flex-end', gap: 4 },
  testBadge: { backgroundColor: '#f59e0b', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  testBadgeText: { color: '#1f1600', fontSize: 10, fontWeight: '900' },
  amountText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  body: { padding: 16, gap: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  methodGrid: { flexDirection: 'row', gap: 6 },
  methodTab: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', gap: 4 },
  methodText: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  panelBox: { padding: 12, borderRadius: 12, borderWidth: 1, gap: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fieldLabel: { fontSize: 12, fontWeight: '700' },
  input: { minHeight: 42, borderRadius: 9, borderWidth: 1, paddingHorizontal: 10, fontSize: 14 },
  twoCol: { flexDirection: 'row', gap: 8 },
  bankGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bankBtn: { width: '31%', paddingVertical: 10, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  summaryBox: { padding: 10, borderRadius: 10, borderWidth: 1, gap: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemImg: { width: 36, height: 36, borderRadius: 6 },
  itemName: { flex: 1, fontSize: 13, fontWeight: '600' },
  itemSub: { fontSize: 13, fontWeight: '800' },
  errBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, borderWidth: 1 },
  payBtn: { backgroundColor: '#2b84ea', minHeight: 46, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  payBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  failBtn: { minHeight: 40, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  secFoot: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 2 },
  successBox: { padding: 24, alignItems: 'center', gap: 12 },
  successTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  receiptGrid: { width: '100%', padding: 14, borderRadius: 12, borderWidth: 1, gap: 8 },
  receiptRow: { fontSize: 13 },
});
