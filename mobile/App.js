import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider, useApp } from './src/i18n';
import AuthScreen from './src/screens/AuthScreen';
import ConsumerDashboardScreen from './src/screens/ConsumerDashboardScreen';
import FarmerDashboardScreen from './src/screens/FarmerDashboardScreen';
import RazorpayCheckoutScreen from './src/screens/RazorpayCheckoutScreen';

function RootNavigator() {
  const { theme, colors } = useApp();
  const [user, setUser] = useState(null);
  const [booted, setBooted] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [paymentLines, setPaymentLines] = useState(null);
  const [consumerTab, setConsumerTab] = useState('market');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem('agritamil_currentUser')
      .then((raw) => raw && setUser(JSON.parse(raw)))
      .finally(() => setBooted(true));
  }, []);

  const handleAuthenticated = async (userData, isFreshLogin = false) => {
    setUser(userData);
    setShowWelcome(Boolean(isFreshLogin));
    await AsyncStorage.setItem('agritamil_currentUser', JSON.stringify(userData));
  };

  const handleLogout = async () => {
    setPaymentLines(null);
    setShowWelcome(false);
    setUser(null);
    await AsyncStorage.removeItem('agritamil_currentUser');
  };

  const handleOrderComplete = async () => {
    if (user?.id) {
      await AsyncStorage.removeItem(`uzhavan_cart_${user.id}`);
    }
    setRefreshKey((k) => k + 1);
  };

  if (!booted) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'left', 'right']}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      {!user ? (
        <AuthScreen onAuthenticated={handleAuthenticated} />
      ) : paymentLines ? (
        <RazorpayCheckoutScreen
          user={user}
          cartLines={paymentLines}
          onOrderComplete={handleOrderComplete}
          onBack={(nextTab) => {
            setPaymentLines(null);
            if (nextTab === 'orders') setConsumerTab('orders');
          }}
        />
      ) : user.role === 'farmer' ? (
        <FarmerDashboardScreen
          user={user}
          showWelcome={showWelcome}
          onDismissWelcome={() => setShowWelcome(false)}
          onLogout={handleLogout}
        />
      ) : (
        <ConsumerDashboardScreen
          user={user}
          showWelcome={showWelcome}
          onDismissWelcome={() => setShowWelcome(false)}
          onLogout={handleLogout}
          onOpenPayment={(lines) => setPaymentLines(lines)}
          initialTab={consumerTab}
          refreshKey={refreshKey}
        />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
