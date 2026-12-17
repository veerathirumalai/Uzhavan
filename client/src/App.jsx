import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Auth from './components/Auth';
import ConsumerDashboard from './components/ConsumerDashboard';
import FarmerDashboard from './components/FarmerDashboard';
import RazorpayCheckout from './components/RazorpayCheckout';
import { LangProvider } from './i18n';

function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Auth />} />
          <Route path="/consumer-dashboard" element={<ConsumerDashboard />} />
          <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
          <Route path="/payment" element={<RazorpayCheckout />} />
        </Routes>
      </BrowserRouter>
    </LangProvider>
  );
}

export default App;
