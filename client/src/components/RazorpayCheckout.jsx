import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useLang, LangToggle, ThemeToggle } from '../i18n';
import { API, getUser, imageFor, itemName, priceOf } from '../shared';

export default function RazorpayCheckout() {
  const { lang, t } = useLang();
  const navigate = useNavigate();
  const user = getUser();
  const cartKey = `uzhavan_cart_${user?.id}`;

  const cartLines = useMemo(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(cartKey)) || {};
      return Object.values(raw);
    } catch {
      return [];
    }
  }, [cartKey]);

  const total = useMemo(
    () => cartLines.reduce((sum, l) => sum + priceOf(l.p) * l.qty, 0),
    [cartLines]
  );

  const [method, setMethod] = useState('upi'); // upi | card | netbanking | wallet
  const [upiId, setUpiId] = useState('success@razorpay');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('SBI');
  const [wallet, setWallet] = useState('PhonePe');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);

  if (user?.role !== 'consumer') return <Navigate to="/" />;
  if (!cartLines.length && !receipt) return <Navigate to="/consumer-dashboard" />;

  const fillTestCard = () => {
    setCard({
      number: '4111 1111 1111 1111',
      expiry: '12/29',
      cvv: '123',
      name: user.name || 'Test Customer',
    });
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setProcessing(true);

    try {
      // Simulate Razorpay gateway handshake
      await new Promise((r) => setTimeout(r, 900));
      const paymentId = `pay_test_${Date.now().toString(36).toUpperCase()}`;

      const res = await fetch(`${API}/api/orders`, {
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

      localStorage.removeItem(cartKey);
      setReceipt(data);
    } catch (err) {
      setErrorMsg(err.message || t('error'));
    } finally {
      setProcessing(false);
    }
  };

  const simulateFailure = async () => {
    setProcessing(true);
    setErrorMsg('');
    await new Promise((r) => setTimeout(r, 500));
    setProcessing(false);
    setErrorMsg(t('rzpFailedMsg'));
  };

  return (
    <main className="rzp-page">
      <div className="rzp-topbar">
        <button type="button" className="btn-outline btn-sm" onClick={() => navigate('/consumer-dashboard')}>
          <ArrowLeft size={15} />
          <span>{t('app')}</span>
        </button>
        <div className="auth-controls-row">
          <ThemeToggle />
          <LangToggle />
        </div>
      </div>

      <div className="rzp-container">
        {/* Razorpay Header */}
        <header className="rzp-header">
          <div className="rzp-merchant">
            <div className="rzp-logo-mark">R</div>
            <div>
              <strong>{t('rzpMerchant')}</strong>
              <small>
                {user.name} · {user.hubNumber}
              </small>
            </div>
          </div>

          <div className="rzp-header-right">
            <span className="rzp-test-badge">{t('rzpTestBadge')}</span>
            <div className="rzp-amount-box">
              <small>{t('total')}</small>
              <strong>₹{(receipt ? receipt.total : total).toFixed(2)}</strong>
            </div>
          </div>
        </header>

        {receipt ? (
          <section className="rzp-success-card">
            <CheckCircle2 size={54} className="rzp-success-icon" />
            <h1>{t('orderSuccess')}</h1>
            <p className="muted">
              {t('rzpTitle')} · {t('rzpTestBadge')}
            </p>

            <div className="rzp-receipt-grid">
              <div>
                <span>{t('orderRef')}</span>
                <strong>{receipt.order_id}</strong>
              </div>
              <div>
                <span>{t('paymentRef')}</span>
                <strong>{receipt.payment_id}</strong>
              </div>
              <div>
                <span>{t('pickupAt')}</span>
                <strong>{receipt.pickup_hub}</strong>
              </div>
              <div>
                <span>{t('total')}</span>
                <strong>₹{receipt.total.toFixed(2)}</strong>
              </div>
            </div>

            <div className="rzp-success-actions">
              <button
                type="button"
                className="btn-primary btn-lg"
                onClick={() => navigate('/consumer-dashboard?tab=orders')}
              >
                {t('myOrders')}
              </button>
              <button
                type="button"
                className="btn-outline btn-lg"
                onClick={() => navigate('/consumer-dashboard')}
              >
                {t('startShopping')}
              </button>
            </div>
          </section>
        ) : (
          <div className="rzp-grid">
            {/* Left: Payment Methods */}
            <section className="rzp-methods-col">
              <h2>{t('rzpPayUsing')}</h2>
              <div className="rzp-method-tabs">
                <button type="button" className={method === 'upi' ? 'on' : ''} onClick={() => setMethod('upi')}>
                  <Smartphone size={17} />
                  <span>{t('rzpUpi')}</span>
                </button>
                <button type="button" className={method === 'card' ? 'on' : ''} onClick={() => setMethod('card')}>
                  <CreditCard size={17} />
                  <span>{t('rzpCard')}</span>
                </button>
                <button
                  type="button"
                  className={method === 'netbanking' ? 'on' : ''}
                  onClick={() => setMethod('netbanking')}
                >
                  <Building2 size={17} />
                  <span>{t('rzpNetbanking')}</span>
                </button>
                <button type="button" className={method === 'wallet' ? 'on' : ''} onClick={() => setMethod('wallet')}>
                  <Wallet size={17} />
                  <span>{t('rzpWallet')}</span>
                </button>
              </div>

              <form onSubmit={handlePay} className="rzp-form">
                {method === 'upi' && (
                  <div className="rzp-panel-box">
                    <label>
                      <span>UPI ID (Razorpay Test)</span>
                      <input value={upiId} onChange={(e) => setUpiId(e.target.value)} required />
                    </label>
                    <small className="field-hint">Test UPI: success@razorpay (or any valid test ID)</small>
                  </div>
                )}

                {method === 'card' && (
                  <div className="rzp-panel-box">
                    <div className="rzp-card-top">
                      <span>Visa / Mastercard / RuPay (Test)</span>
                      <button type="button" className="btn-link" onClick={fillTestCard}>
                        {t('rzpFillTestCard')}
                      </button>
                    </div>
                    <label>
                      <span>Card Number</span>
                      <input
                        placeholder="4111 1111 1111 1111"
                        value={card.number}
                        onChange={(e) => setCard({ ...card, number: e.target.value })}
                        required
                      />
                    </label>
                    <div className="form-two">
                      <label>
                        <span>Expiry (MM/YY)</span>
                        <input
                          placeholder="12/29"
                          value={card.expiry}
                          onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                          required
                        />
                      </label>
                      <label>
                        <span>CVV</span>
                        <input
                          placeholder="123"
                          maxLength={4}
                          value={card.cvv}
                          onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                          required
                        />
                      </label>
                    </div>
                    <label>
                      <span>Cardholder Name</span>
                      <input
                        placeholder={user.name}
                        value={card.name}
                        onChange={(e) => setCard({ ...card, name: e.target.value })}
                        required
                      />
                    </label>
                  </div>
                )}

                {method === 'netbanking' && (
                  <div className="rzp-panel-box">
                    <div className="rzp-bank-grid">
                      {['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Indian Bank', 'IOB'].map((b) => (
                        <button
                          type="button"
                          key={b}
                          className={bank === b ? 'on' : ''}
                          onClick={() => setBank(b)}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {method === 'wallet' && (
                  <div className="rzp-panel-box">
                    <div className="rzp-bank-grid">
                      {['PhonePe', 'Paytm', 'Amazon Pay', 'Freecharge'].map((w) => (
                        <button
                          type="button"
                          key={w}
                          className={wallet === w ? 'on' : ''}
                          onClick={() => setWallet(w)}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="alert-banner warn" role="alert">
                    <AlertTriangle size={17} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="rzp-pay-actions">
                  <button type="submit" className="rzp-pay-btn" disabled={processing}>
                    <Lock size={16} />
                    <span>{processing ? t('rzpProcessing') : `${t('rzpPayNow')} ₹${total.toFixed(2)}`}</span>
                  </button>
                  <button type="button" className="btn-danger-ghost" disabled={processing} onClick={simulateFailure}>
                    {t('rzpSimFail')}
                  </button>
                </div>

                <div className="rzp-secure-foot">
                  <ShieldCheck size={15} />
                  <span>Secured by Razorpay Test Gateway • No real money is charged</span>
                </div>
              </form>
            </section>

            {/* Right: Order Items Summary */}
            <aside className="rzp-summary-col">
              <h3>
                {t('cart')} ({cartLines.length})
              </h3>
              <div className="rzp-items-list">
                {cartLines.map(({ p, qty }) => (
                  <div key={p.product_id} className="rzp-item-row">
                    <img src={imageFor(p)} alt="" />
                    <div>
                      <strong>{itemName(p, lang)}</strong>
                      <small>
                        {qty} {t('kg')} × ₹{priceOf(p)}
                      </small>
                    </div>
                    <b>₹{(priceOf(p) * qty).toFixed(2)}</b>
                  </div>
                ))}
              </div>
              <div className="rzp-summary-foot">
                <div>
                  <span>{t('pickupFee')}</span>
                  <span className="free-tag">{t('free')}</span>
                </div>
                <div className="rzp-total-line">
                  <span>{t('total')}</span>
                  <strong>₹{total.toFixed(2)}</strong>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
