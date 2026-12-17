import { BellRing, CheckCircle2, MapPin, PhoneCall, ShoppingBag, TrendingUp, X } from 'lucide-react';
import { useLang } from '../i18n';

export default function WelcomeModal({ user, onClose }) {
  const { t } = useLang();
  if (!user) return null;

  const isFarmer = user.role === 'farmer';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel welcome-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="icon-btn welcome-close" onClick={onClose} aria-label={t('close')}>
          <X size={18} />
        </button>

        <div className="welcome-hero">
          <img src="/logo.jpg" alt={t('app')} className="welcome-logo-img" />
          <span className="welcome-hub-badge">
            <MapPin size={13} /> {t('hub')} {user.hubNumber} · {user.village}
          </span>
          <h2>
            {t('welcome')}, {user.name}
          </h2>
          <p className="welcome-subtitle">
            {isFarmer ? t('welcomeFarmerTitle') : t('welcomeCustomerTitle')}
          </p>
        </div>

        <p className="welcome-desc">
          {isFarmer ? t('welcomeFarmerDesc') : t('welcomeCustomerDesc')}
        </p>

        <div className="welcome-highlights">
          {isFarmer ? (
            <>
              <div>
                <BellRing size={17} />
                <span>{t('lowStockBannerTitle')}</span>
              </div>
              <div>
                <ShoppingBag size={17} />
                <span>{t('tabOrders')}</span>
              </div>
              <div>
                <TrendingUp size={17} />
                <span>{t('tabAnalytics')}</span>
              </div>
            </>
          ) : (
            <>
              <div>
                <ShoppingBag size={17} />
                <span>{t('market')}</span>
              </div>
              <div>
                <PhoneCall size={17} />
                <span>{t('contactFarmer')}</span>
              </div>
              <div>
                <CheckCircle2 size={17} />
                <span>{t('rzpTitle')}</span>
              </div>
            </>
          )}
        </div>

        <button type="button" className="btn-swiggy-orange btn-full btn-lg" onClick={onClose}>
          {isFarmer ? t('goToStore') : t('startShopping')}
        </button>
      </div>
    </div>
  );
}
