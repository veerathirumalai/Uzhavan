import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Moon, Sun } from "lucide-react-native";

const T = {
  app: ["அக்ரிதமிழ்", "AgriTamil"],
  tagline: [
    "விவசாயியிடமிருந்து நேராக உங்கள் வீட்டிற்கு",
    "Direct from Tamil Nadu farms to your home",
  ],
  heritageTag: [
    "தமிழ் மரபு • நேரடி வேளாண் சந்தை",
    "Tamil Heritage • Direct Farm Market",
  ],
  lightMode: ["பகல்", "Light"],
  darkMode: ["இரவு", "Dark"],
  login: ["உள்நுழைக", "Log in"],
  register: ["புதிய பதிவு", "Register"],
  farmer: ["விவசாயி", "Farmer"],
  consumer: ["வாடிக்கையாளர்", "Customer"],
  farmerSub: [
    "உங்கள் விளைபொருளை நேரடியாக விற்கவும்",
    "Sell your harvest directly",
  ],
  consumerSub: [
    "உங்கள் மண்டல மையத்திலிருந்து புதிய பொருட்கள்",
    "Buy fresh from your regional hub",
  ],
  name: ["முழுப் பெயர்", "Full name"],
  age: ["வயது", "Age"],
  gender: ["பாலினம்", "Gender"],
  male: ["ஆண்", "Male"],
  female: ["பெண்", "Female"],
  other: ["மற்றவை", "Other"],
  village: ["கிராமம் / நகரம்", "Village / Town"],
  villageHint: [
    "எ.கா: சென்னை, மதுரை, பொள்ளாச்சி",
    "e.g. Chennai, Madurai, Pollachi",
  ],
  phone: ["மொபைல் எண் (10 இலக்கம்)", "Mobile number (10 digits)"],
  sendOtp: ["OTP அனுப்பு", "Send OTP"],
  otp: ["ஒருமுறை கடவுச்சொல் (OTP)", "Enter OTP"],
  otpHint: ["சோதனை OTP: 1234", "Demo OTP: 1234"],
  back: ["எண்ணை மாற்று", "Change number"],
  registered: ["பதிவு முடிந்தது! மையக் குறியீடு:", "Registered! Hub code:"],
  exists: [
    "இந்த எண் ஏற்கனவே பதிவாகியுள்ளது",
    "This number is already registered",
  ],
  notFound: ["இந்த எண் பதிவு செய்யப்படவில்லை", "This number is not registered"],
  badOtp: ["தவறான OTP", "Invalid OTP"],
  error: [
    "சர்வர் இணைப்புப் பிழை. மீண்டும் முயற்சிக்கவும்",
    "Server connection error. Check API URL & retry",
  ],
  assignedHub: ["ஒதுக்கப்பட்ட மையம்", "Assigned Hub"],
  hubCovered: ["மண்டல மையங்கள்", "Regional hubs"],
  hubNotCovered: [
    "இந்த ஊருக்கு அருகில் மையம் இல்லை",
    "No hub near this town yet",
  ],
  hub: ["மையம்", "Hub"],
  logout: ["வெளியேறு", "Log out"],
  search: [
    "காய்கறி, பழம் அல்லது விவசாயி தேடு...",
    "Search produce or farmers...",
  ],
  all: ["அனைத்தும்", "All"],
  veg: ["காய்கறிகள்", "Vegetables"],
  fruit: ["பழங்கள்", "Fruits"],
  greens: ["கீரை & மூலிகை", "Greens & Herbs"],
  grain: ["தானியம் & சிறுதானியம்", "Grains & Millets"],
  market: ["உங்கள் மண்டலச் சந்தை", "Fresh in Your Region"],
  offers: ["இன்றைய சிறப்புத் தள்ளுபடி", "Today's Harvest Offers"],
  empty: [
    "உங்கள் மண்டலத்தில் பொருட்கள் இல்லை",
    "No produce in your region for this filter",
  ],
  near: ["உங்கள் மையம்", "Your Hub"],
  far: ["மண்டல மையம்", "Regional Hub"],
  kmAway: ["கி.மீ", "km"],
  allNearby: ["மண்டலத்தின் அனைத்து மையங்கள்", "All Regional Hubs"],
  myHubOnly: ["என் மையம் மட்டும்", "My Hub Only"],
  whatsOnMind: ["பொருள் வாரியாகத் தேடுங்கள்", "Shop by Produce"],
  addBtn: ["சேர்", "ADD"],
  viewCart: ["கூடையைப் பார்", "VIEW CART"],
  itemsLabel: ["பொருட்கள்", "items"],
  itemLabel: ["பொருள்", "item"],
  sortRecommended: ["அருகிலுள்ளவை முதலில்", "Nearby First"],
  sortPriceLow: ["விலை ↑", "Price ↑"],
  sortPriceHigh: ["விலை ↓", "Price ↓"],
  sortDiscount: ["தள்ளுபடி", "Offers"],
  itemTotal: ["பொருட்கள் தொகை", "Item Total"],
  pickupFee: ["மைய சேகரிப்புக் கட்டணம்", "Hub Pickup Fee"],
  free: ["இலவசம்", "FREE"],
  hubNetwork: ["மண்டல மைய விவரம்", "Regional Hub Network"],
  hubPolicyTitle: [
    "மாவட்ட / மண்டல அடிப்படையிலான சந்தை",
    "Strict District & Regional Matching",
  ],
  hubPolicyDesc: [
    "உங்கள் மாவட்ட/மண்டலக் குறியீட்டுடன் இணைந்த மையங்களின் பொருட்கள் மட்டுமே காட்டப்படும். பிற மாவட்டப் பொருட்கள் காட்டப்படாது.",
    "Only produce from hubs in your district/region code is shown. Products from other districts are excluded.",
  ],
  activeZones: ["உங்கள் மண்டல மையங்கள்", "Your Regional Hubs"],
  excludedSample: [
    "விலக்கப்பட்ட பிற மாவட்ட மையங்கள்",
    "Excluded Other-District Hubs",
  ],
  harvestedOn: ["அறுவடை", "Harvested"],
  harvestToday: ["இன்று", "Today"],
  harvestYesterday: ["நேற்று", "Yesterday"],
  harvestDaysAgo: ["நாட்களுக்கு முன்", "days ago"],
  harvestDateLabel: ["அறுவடை தேதி (YYYY-MM-DD)", "Harvest Date (YYYY-MM-DD)"],
  welcome: ["வணக்கம்", "Vanakkam"],
  fresh: [
    "இன்று அறுவடை, நேரடியாக உங்கள் இல்லத்திற்கு",
    "Harvested today, direct to your table",
  ],
  b2: [
    "விவசாயியே விலை நிர்ணயிக்கும் நியாயமான சந்தை",
    "Fair pricing set by Tamil Nadu farmers",
  ],
  c1: ["நேரடி விவசாயி", "Direct Farmer"],
  c2: ["இடைத்தரகர் இல்லை", "Zero Middlemen"],
  c3: ["மண்டல மையம்", "Regional Hub"],
  welcomeCustomerTitle: [
    "உழவன் சந்தைக்கு வரவேற்கிறோம்",
    "Welcome to Uzhavan Direct",
  ],
  welcomeCustomerDesc: [
    "உங்கள் மண்டல விவசாயிகளிடமிருந்து நேரடியாகப் புதிய பொருட்களை வாங்குங்கள். Razorpay சோதனை கட்டணம் மூலம் ஆர்டர் செய்யலாம்.",
    "Shop fresh produce from farmers in your region with harvest dates, farmer contact, and Razorpay test checkout.",
  ],
  welcomeFarmerTitle: [
    "உங்கள் விவசாயக் கடை தயார்",
    "Welcome to Your Farm Store",
  ],
  welcomeFarmerDesc: [
    "படத்துடன் விளைபொருட்களைச் சேருங்கள். இருப்பு எச்சரிக்கை, ஆர்டர் விவரங்கள் மற்றும் விற்பனை வரைபடத்தைப் பாருங்கள்.",
    "Upload farm photos, modify discounts, track harvest dates, get low-stock alerts, and view sales charts.",
  ],
  startShopping: ["சந்தையைப் பார்", "Explore Produce"],
  goToStore: ["என் கடைக்குச் செல்", "Go to Dashboard"],
  off: ["தள்ளுபடி", "OFF"],
  cart: ["கூடை", "Cart"],
  total: ["மொத்தத் தொகை", "Total"],
  checkout: ["கட்டணம் செலுத்தச் செல்", "Proceed to Pay"],
  orderSuccess: [
    "கட்டணம் & ஆர்டர் உறுதி செய்யப்பட்டது!",
    "Payment & Order Confirmed!",
  ],
  orderRef: ["ஆர்டர் எண்", "Order ID"],
  paymentRef: ["கட்டண எண்", "Payment ID"],
  pickupAt: ["பெறும் மையம்", "Pickup Hub"],
  close: ["மூடு", "Close"],
  kg: ["கிலோ", "kg"],
  inStock: ["கையிருப்பு", "in stock"],
  myOrders: ["எனது ஆர்டர்கள்", "My Orders"],
  noOrders: ["இதுவரை ஆர்டர்கள் எதுவும் இல்லை", "No orders placed yet"],
  statusConfirmed: ["உறுதி செய்யப்பட்டது", "Confirmed"],
  statusReady: ["மையத்தில் தயார்", "Ready at Hub"],
  statusCompleted: ["நிறைவடைந்தது", "Completed"],
  contactFarmer: ["விவசாயியைத் தொடர்பு கொள்", "Contact Farmer"],
  callFarmer: ["அழைக்க", "Call"],
  whatsappFarmer: ["வாட்ஸ்அப்", "WhatsApp"],
  farmerPhoneLabel: ["தொடர்பு எண்", "Contact Phone"],
  rzpTitle: ["Razorpay சோதனை கட்டணம்", "Razorpay Test Checkout"],
  rzpTestBadge: ["TEST MODE", "TEST MODE"],
  rzpMerchant: ["உழவன் நேரடிச் சந்தை", "Uzhavan Direct Market"],
  rzpPayUsing: ["கட்டண முறை", "Select Payment Method"],
  rzpUpi: ["UPI / QR", "UPI / QR"],
  rzpCard: ["கார்டு", "Card"],
  rzpNetbanking: ["நெட்பேங்கிங்", "Netbanking"],
  rzpWallet: ["வாலட்", "Wallet"],
  rzpFillTestCard: ["சோதனை கார்டு நிரப்பு", "Fill Test Card"],
  rzpPayNow: ["செலுத்து", "Pay"],
  rzpSimFail: ["தோல்வியைச் சோதி", "Simulate Failure"],
  rzpFailedMsg: [
    "சோதனை கட்டணம் தோல்வியடைந்தது.",
    "Test payment failed (simulated).",
  ],
  rzpProcessing: ["சரிபார்க்கப்படுகிறது...", "Verifying payment..."],
  profile: ["விவசாயி விவரம்", "Farmer Profile"],
  since: ["உறுப்பினரானது", "Member since"],
  items: ["விற்பனைப் பொருட்கள்", "Listed Produce"],
  tabInventory: ["என் பொருட்கள்", "My Produce"],
  tabOrders: ["ஆர்டர்கள்", "Orders"],
  tabAnalytics: ["விற்பனை", "Sales"],
  lowStockBannerTitle: [
    "குறைந்த கையிருப்பு எச்சரிக்கை",
    "Low Stock Warning Alert",
  ],
  lowStockBannerDesc: [
    "கீழ்க்காணும் பொருட்களின் இருப்பு குறைந்து வருகிறது (≤ 5 கிலோ):",
    "These items are running low or out of stock (≤ 5 kg):",
  ],
  lowStockChip: ["இருப்பு குறைவு", "Low"],
  outOfStockChip: ["தீர்ந்தது", "Out"],
  customerLabel: ["வாடிக்கையாளர்", "Customer"],
  markReady: ["தயார் எனக் குறி", "Mark Ready"],
  markDone: ["நிறைவடைந்தது", "Complete"],
  totalEarned: ["மொத்த வருவாய்", "Total Earnings"],
  totalSoldKg: ["விற்ற அளவு", "Sold Qty"],
  totalOrdersCount: ["ஆர்டர்கள்", "Orders"],
  topSeller: ["அதிக விற்பனை", "Top Item"],
  salesBarTitle: [
    "பொருள் வாரியான விற்பனை வரைபடம்",
    "Item-Wise Sales Bar Graph",
  ],
  metricRevenue: ["வருவாய் (₹)", "Revenue (₹)"],
  metricQty: ["அளவு (கிலோ)", "Qty (kg)"],
  itemBreakdown: ["விற்பனை விவரம்", "Sales Breakdown"],
  noSalesYet: ["இதுவரை விற்பனைப் பதிவுகள் இல்லை.", "No sales recorded yet."],
  mine: ["எனது விளைபொருட்கள்", "My Farm Produce"],
  add: ["பொருள் சேர்", "Add Produce"],
  edit: ["திருத்து", "Edit"],
  del: ["நீக்கு", "Delete"],
  confirmDel: ["இந்தப் பொருளை நீக்கவா?", "Delete this listing?"],
  kpiItems: ["பொருட்கள்", "Items"],
  kpiStock: ["மொத்த இருப்பு", "Stock"],
  kpiOffers: ["தள்ளுபடிகள்", "Offers"],
  kpiHub: ["உங்கள் மையம்", "Your Hub"],
  pick: ["பொருளைத் தேர்வு செய்க", "Select Produce"],
  editTitle: ["பொருளைத் திருத்து", "Edit Produce"],
  custom: ["பொருளின் பெயர் (தமிழ்)", "Item name (Tamil)"],
  customEn: ["ஆங்கிலப் பெயர்", "English name (optional)"],
  category: ["வகை", "Category"],
  price: ["விலை / கிலோ (₹)", "Price / kg (₹)"],
  qty: ["அளவு (கிலோ)", "Stock (kg)"],
  discountLabel: ["தள்ளுபடி (%)", "Discount (%)"],
  modifyDiscount: ["தள்ளுபடி மாற்று (%)", "Modify Discount (%)"],
  applyDiscount: ["சேமி", "Apply"],
  photo: ["புகைப்படம் பதிவேற்றம்", "Upload Product Photo"],
  takePhoto: ["கேமரா", "Camera"],
  chooseGallery: ["கேலரி", "Gallery"],
  removePhoto: ["படத்தை நீக்கு", "Remove"],
  save: ["வெளியிடு", "Publish"],
  update: ["சேமி", "Save Changes"],
  cancel: ["ரத்து", "Cancel"],
  serverUrlLabel: ["சர்வர் முகவரி (API URL)", "Server API URL"],
  scriptureLabel: [
    "திருக்குறள் • தமிழ் வேளாண் மரபு",
    "Tamil Scripture • Farming Heritage",
  ],
};

const LIGHT_COLORS = {
  bg: "#f5f5f7",
  card: "#ffffff",
  surface: "#f8f9fb",
  surfaceAlt: "#f1f2f5",
  border: "#e5e7ec",
  ink: "#1f2430",
  muted: "#646978",
  orange: "#fc8019",
  orangeDark: "#e26a08",
  green: "#1ba672",
  greenDark: "#15885c",
  kumkum: "#6b1d26",
  bronze: "#8c6230",
  scriptureBg: "#fbf8f3",
  scriptureBorder: "#e9e0d2",
  alertBg: "#fff7ed",
  alertBorder: "#fdba74",
  alertText: "#9a3412",
  greenSoft: "#e8f8f1",
  danger: "#dc2626",
  dangerSoft: "#fef2f2",
};

const DARK_COLORS = {
  bg: "#0f1117",
  card: "#171b24",
  surface: "#1d2230",
  surfaceAlt: "#242a3b",
  border: "#2e3547",
  ink: "#f3f5fa",
  muted: "#a3aac0",
  orange: "#fc8019",
  orangeDark: "#ff9642",
  green: "#1ba672",
  greenDark: "#34d399",
  kumkum: "#fca5a5",
  bronze: "#e5b876",
  scriptureBg: "#1b202c",
  scriptureBorder: "#31394d",
  alertBg: "#2b1b12",
  alertBorder: "#c25918",
  alertText: "#fed7aa",
  greenSoft: "#132d24",
  danger: "#ef4444",
  dangerSoft: "#2d1518",
};

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const sysScheme = useColorScheme();
  const [lang, setLangState] = useState("ta");
  const [theme, setThemeState] = useState(
    sysScheme === "dark" ? "dark" : "light",
  );

  useEffect(() => {
    AsyncStorage.getItem("uzhavan_lang")
      .then((v) => v && setLangState(v))
      .catch(() => {});
    AsyncStorage.getItem("uzhavan_theme")
      .then((v) => (v === "dark" || v === "light") && setThemeState(v))
      .catch(() => {});
  }, []);

  const setLang = (next) => {
    setLangState(next);
    AsyncStorage.setItem("uzhavan_lang", next).catch(() => {});
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setThemeState(next);
    AsyncStorage.setItem("uzhavan_theme", next).catch(() => {});
  };

  const t = (k) => T[k]?.[lang === "ta" ? 0 : 1] ?? k;
  const colors = theme === "dark" ? DARK_COLORS : LIGHT_COLORS;

  return (
    <Ctx.Provider value={{ lang, setLang, theme, toggleTheme, colors, t }}>
      {children}
    </Ctx.Provider>
  );
}

export function LangToggle() {
  const { lang, setLang, colors } = useApp();
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
      ]}
    >
      <Pressable
        onPress={() => setLang("ta")}
        style={[
          styles.pillBtn,
          lang === "ta" && { backgroundColor: colors.ink },
        ]}
      >
        <Text
          style={[
            styles.pillText,
            { color: lang === "ta" ? colors.card : colors.muted },
          ]}
        >
          தமிழ்
        </Text>
      </Pressable>
      <Pressable
        onPress={() => setLang("en")}
        style={[
          styles.pillBtn,
          lang === "en" && { backgroundColor: colors.ink },
        ]}
      >
        <Text
          style={[
            styles.pillText,
            { color: lang === "en" ? colors.card : colors.muted },
          ]}
        >
          EN
        </Text>
      </Pressable>
    </View>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme, colors } = useApp();
  const isDark = theme === "dark";
  return (
    <Pressable
      onPress={toggleTheme}
      style={[
        styles.themeBtn,
        { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
      ]}
    >
      {isDark ? (
        <Sun size={16} color={colors.orange} />
      ) : (
        <Moon size={16} color={colors.ink} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    borderRadius: 999,
    borderWidth: 1,
    padding: 2,
  },
  pillBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  themeBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
