/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const T = {
  // Brand & Core
  app: ["அக்ரிதமிழ்", "AgriTamil"],
  tagline: [
    "விவசாயியிடமிருந்து நேராக உங்கள் வீட்டிற்கு",
    "Direct from Tamil Nadu farms to your home",
  ],
  heritageTag: [
    "தமிழ் மரபு • நேரடி வேளாண் சந்தை",
    "Tamil Heritage • Direct Farm Market",
  ],

  // Theme
  lightMode: ["பகல்", "Light"],
  darkMode: ["இரவு", "Dark"],
  switchTheme: ["நிறப் பயன்முறை மாற்று", "Toggle Light/Dark mode"],

  // Auth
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
    "எ.கா: சென்னை, மதுரை, பொள்ளாச்சி, தஞ்சாவூர்",
    "e.g. Chennai, Madurai, Pollachi, Thanjavur",
  ],
  phone: ["மொபைல் எண் (10 இலக்கம்)", "Mobile number (10 digits)"],
  sendOtp: ["OTP அனுப்பு", "Send OTP"],
  otp: ["ஒருமுறை கடவுச்சொல் (OTP)", "Enter OTP"],
  otpHint: ["சோதனை OTP: 1234", "Demo OTP: 1234"],
  back: ["எண்ணை மாற்று", "Change number"],
  registered: [
    "பதிவு வெற்றிகரமாக முடிந்தது! உங்கள் மையக் குறியீடு:",
    "Registered successfully! Your hub code:",
  ],
  exists: [
    "இந்த எண் ஏற்கனவே பதிவாகியுள்ளது",
    "This mobile number is already registered",
  ],
  notFound: [
    "இந்த எண் பதிவு செய்யப்படவில்லை",
    "This mobile number is not registered",
  ],
  badOtp: ["தவறான OTP", "Invalid OTP"],
  error: [
    "சர்வர் பிழை. மீண்டும் முயற்சிக்கவும்",
    "Server error. Please try again",
  ],
  assignedHub: ["ஒதுக்கப்பட்ட மையம்", "Assigned Hub"],
  hubCovered: ["அருகிலுள்ள மையங்கள்", "Regional hubs included"],
  hubNotCovered: [
    "இந்த ஊருக்கு அருகில் மையம் இல்லை — பட்டியலிலுள்ள நகரத்தைத் தேர்ந்தெடுக்கவும்",
    "No hub near this town yet — choose a listed Tamil Nadu town",
  ],

  // Navigation & Shared
  hub: ["மையம்", "Hub"],
  logout: ["வெளியேறு", "Log out"],
  search: [
    "காய்கறி, பழம் அல்லது விவசாயி தேடு...",
    "Search vegetables, fruits, or farmers...",
  ],
  all: ["அனைத்தும்", "All"],
  veg: ["காய்கறிகள்", "Vegetables"],
  fruit: ["பழங்கள்", "Fruits"],
  greens: ["கீரை & மூலிகை", "Greens & Herbs"],
  grain: ["தானியம் & சிறுதானியம்", "Grains & Millets"],

  // Consumer Market
  market: ["உங்கள் மண்டலச் சந்தை", "Fresh in Your Region"],
  offers: ["இன்றைய சிறப்புத் தள்ளுபடி", "Today's Harvest Offers"],
  empty: [
    "உங்கள் மண்டல மையங்களில் தற்போது பொருட்கள் இல்லை",
    "No produce available in your region for this filter yet",
  ],
  near: ["உங்கள் மையம்", "Your Hub"],
  far: ["அருகிலுள்ள மையம்", "Regional Hub"],
  kmAway: ["கி.மீ", "km"],
  allNearby: ["மண்டலத்தின் அனைத்து மையங்கள்", "All Regional Hubs"],
  myHubOnly: ["என் மையம் மட்டும்", "My Hub Only"],
  whatsOnMind: ["பொருள் வாரியாகத் தேடுங்கள்", "Shop by Produce"],
  addBtn: ["சேர்", "ADD"],
  viewCart: ["கூடையைப் பார்", "VIEW CART"],
  itemsLabel: ["பொருட்கள்", "items"],
  itemLabel: ["பொருள்", "item"],
  sortBy: ["வரிசை", "Sort"],
  sortRecommended: ["அருகிலுள்ளவை முதலில்", "Nearby First"],
  sortPriceLow: ["விலை: குறைவு முதல்", "Price: Low to High"],
  sortPriceHigh: ["விலை: அதிகம் முதல்", "Price: High to Low"],
  sortDiscount: ["அதிக தள்ளுபடி", "Highest Discount"],
  itemTotal: ["பொருட்கள் தொகை", "Item Total"],
  pickupFee: ["மைய சேகரிப்புக் கட்டணம்", "Hub Pickup Fee"],
  free: ["இலவசம்", "FREE"],
  hubNetwork: ["மண்டல மைய விவரம்", "Regional Hub Network"],
  hubPolicyTitle: [
    "மாவட்ட / மண்டல அடிப்படையிலான சந்தை",
    "Strict District & Regional Matching",
  ],
  hubPolicyDesc: [
    "உங்கள் மாவட்ட/மண்டலக் குறியீட்டுடன் இணைந்த மையங்களின் பொருட்கள் மட்டுமே காட்டப்படும். பிற மாவட்டப் பொருட்கள் (எ.கா. சென்னைக்கு மதுரை) காட்டப்படாது.",
    "Only produce from hubs in your district/region code is shown. Products from other districts (e.g. Madurai for Chennai) are strictly excluded.",
  ],
  activeZones: ["உங்கள் மண்டல மையங்கள்", "Your Regional Hubs"],
  excludedSample: [
    "விலக்கப்பட்ட பிற மாவட்ட மையங்கள்",
    "Excluded Other-District Hubs",
  ],
  noHub: [
    "இந்த ஊருக்கு அருகில் இன்னும் மையம் இல்லை. அருகிலுள்ள நகரத்தின் பெயரை உள்ளிடவும்",
    "No hub near this town yet. Enter your nearest listed town",
  ],

  // Harvest date labels
  harvestedOn: ["அறுவடை", "Harvested"],
  harvestToday: ["இன்று", "Today"],
  harvestYesterday: ["நேற்று", "Yesterday"],
  harvestDaysAgo: ["நாட்களுக்கு முன்", "days ago"],
  harvestDateLabel: ["அறுவடை தேதி", "Harvest Date"],

  // Hero & Features
  welcome: ["வணக்கம்", "Vanakkam"],
  fresh: [
    "இன்று அறுவடை, நேரடியாக உங்கள் இல்லத்திற்கு",
    "Harvested today, delivered straight to your table",
  ],
  b2: [
    "விவசாயியே விலை நிர்ணயிக்கும் நியாயமான சந்தை",
    "Fair pricing set directly by Tamil Nadu farmers",
  ],
  b3: [
    "அருகிலுள்ள உழவன் மையத்தில் விரைவான சேகரிப்பு",
    "Fast, fresh pickup from your local Uzhavan hub",
  ],
  c1: ["நேரடி விவசாயி", "Direct from Farmer"],
  c2: ["இடைத்தரகர் இல்லை", "Zero Middlemen"],
  c3: ["மண்டல மையம்", "Regional Hub Only"],

  // Welcome Pop-up
  welcomeCustomerTitle: [
    "உழவன் சந்தைக்கு வரவேற்கிறோம்",
    "Welcome to Uzhavan Direct",
  ],
  welcomeCustomerDesc: [
    "உங்கள் மாவட்ட/மண்டல விவசாயிகளிடமிருந்து நேரடியாகப் புதிய காய்கறிகள் மற்றும் பழங்களை வாங்குங்கள். Razorpay சோதனை கட்டணம் மூலம் ஆர்டர் செய்யலாம்.",
    "Shop fresh produce from farmers in your region with harvest dates, direct farmer contact, and Razorpay test checkout.",
  ],
  welcomeFarmerTitle: [
    "உங்கள் விவசாயக் கடை தயார்",
    "Welcome to Your Farm Store",
  ],
  welcomeFarmerDesc: [
    "உங்கள் விளைபொருட்களைப் படத்துடன் பதிவேற்றுங்கள். இருப்பு குறையும்போது எச்சரிக்கை, ஆர்டர் விவரங்கள் மற்றும் விற்பனை வரைபடத்தைப் பாருங்கள்.",
    "Manage produce photos, set custom discounts, track harvest dates, receive low-stock alerts, and view earnings analytics.",
  ],
  startShopping: ["சந்தையைப் பார்", "Explore Produce"],
  goToStore: ["என் கடைக்குச் செல்", "Go to My Dashboard"],

  // Location & Cart & Orders & Razorpay
  deliver: ["உங்கள் விநியோக மையம்", "Your Delivery Hub"],
  detect: ["வரைபடத்தில் பார்", "View on Map"],
  noLoc: ["இருப்பிட அனுமதி கிடைக்கவில்லை", "Location permission not available"],
  off: ["தள்ளுபடி", "OFF"],
  add2: ["கூடையில் சேர்", "Add to Cart"],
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

  // Orders & Contact Farmer
  myOrders: ["எனது ஆர்டர்கள்", "My Orders"],
  noOrders: ["இதுவரை ஆர்டர்கள் எதுவும் இல்லை", "No orders placed yet"],
  orderDate: ["தேதி", "Date"],
  orderStatus: ["நிலை", "Status"],
  statusConfirmed: ["உறுதி செய்யப்பட்டது", "Confirmed"],
  statusReady: ["மையத்தில் தயார்", "Ready at Hub"],
  statusCompleted: ["நிறைவடைந்தது", "Completed"],
  contactFarmer: ["விவசாயியைத் தொடர்பு கொள்", "Contact Farmer"],
  callFarmer: ["அழைக்க", "Call"],
  whatsappFarmer: ["வாட்ஸ்அப்", "WhatsApp"],
  copyPhone: ["எண்ணை நகலெடு", "Copy Number"],
  copied: ["நகலெடுக்கப்பட்டது", "Copied!"],
  farmerPhoneLabel: ["தொடர்பு எண்", "Contact Phone"],

  // Razorpay Test Checkout
  rzpTitle: ["Razorpay சோதனை கட்டணப் பக்கம்", "Razorpay Test Checkout"],
  rzpTestBadge: ["சோதனை முறை (Test Mode)", "TEST MODE"],
  rzpMerchant: ["உழவன் நேரடிச் சந்தை", "Uzhavan Direct Market"],
  rzpPayUsing: ["கட்டண முறையைத் தேர்ந்தெடுக்கவும்", "Select Payment Method"],
  rzpUpi: ["UPI / QR குறியீடு", "UPI / QR"],
  rzpCard: ["டெபிட் / கிரெடிட் கார்டு", "Card"],
  rzpNetbanking: ["நெட்பேங்கிங்", "Netbanking"],
  rzpWallet: ["வாலட்", "Wallet"],
  rzpFillTestCard: ["சோதனை கார்டு நிரப்பு", "Fill Test Visa Card"],
  rzpPayNow: ["இப்போது செலுத்து", "Pay"],
  rzpSimFail: ["தோல்வியைச் சோதி", "Simulate Failure"],
  rzpFailedMsg: [
    "சோதனை கட்டணம் தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.",
    "Test payment failed (simulated). Please retry.",
  ],
  rzpProcessing: [
    "கட்டணம் சரிபார்க்கப்படுகிறது...",
    "Verifying payment with Razorpay...",
  ],

  // Farmer Profile
  profile: ["விவசாயி விவரம்", "Farmer Profile"],
  since: ["உறுப்பினரானது", "Member since"],
  items: ["விற்பனைக்கு உள்ள பொருட்கள்", "Listed Produce"],

  // Farmer Dashboard: Tabs, Low Stock Warnings, Orders, Sales Bar Graph
  tabInventory: ["என் விளைபொருட்கள்", "My Produce"],
  tabOrders: ["வந்த ஆர்டர்கள்", "Orders Received"],
  tabAnalytics: ["விற்பனை & வருவாய்", "Sales & Earnings"],
  lowStockBannerTitle: [
    "குறைந்த கையிருப்பு எச்சரிக்கை",
    "Low Stock Warning Alert",
  ],
  lowStockBannerDesc: [
    "கீழ்க்காணும் பொருட்களின் கையிருப்பு குறைந்து வருகிறது (≤ 5 கிலோ). கையிருப்பைப் புதுப்பிக்கவும்:",
    "The following items are running low or out of stock (≤ 5 kg). Please restock soon:",
  ],
  lowStockChip: ["இருப்பு குறைவு", "Low Stock"],
  outOfStockChip: ["இருப்பு தீர்ந்தது", "Out of Stock"],
  customerLabel: ["வாடிக்கையாளர்", "Customer"],
  markReady: ["தயார் எனக் குறி", "Mark Ready at Hub"],
  markDone: ["நிறைவடைந்தது", "Mark Completed"],
  totalEarned: ["மொத்த வருவாய்", "Total Earnings"],
  totalSoldKg: ["விற்ற அளவு", "Total Sold"],
  totalOrdersCount: ["மொத்த ஆர்டர்கள்", "Orders Count"],
  topSeller: ["அதிகம் விற்ற பொருள்", "Top Selling Item"],
  salesBarTitle: [
    "பொருள் வாரியான விற்பனை வரைபடம்",
    "Item-Wise Sales Bar Graph",
  ],
  metricRevenue: ["வருவாய் (₹)", "Revenue (₹)"],
  metricQty: ["விற்ற அளவு (கிலோ)", "Quantity Sold (kg)"],
  itemBreakdown: ["விற்பனை விவர அட்டவணை", "Item Sales Breakdown"],
  noSalesYet: [
    "இதுவரை விற்பனைப் பதிவுகள் இல்லை — வாடிக்கையாளர் ஆர்டர் செய்தவுடன் இங்கே தோன்றும்.",
    "No sales recorded yet — chart and stats will appear as customers place orders.",
  ],

  // Farmer Add/Edit Form & Discount Modification
  mine: ["எனது விளைபொருட்கள்", "My Farm Produce"],
  add: ["புதிய பொருள் சேர்", "Add Produce"],
  edit: ["திருத்து", "Edit"],
  del: ["நீக்கு", "Delete"],
  confirmDel: ["இந்தப் பொருளை நீக்கவா?", "Remove this produce listing?"],
  kpiItems: ["பட்டியலிட்ட பொருட்கள்", "Listed Items"],
  kpiStock: ["மொத்த கையிருப்பு", "Total Stock"],
  kpiOffers: ["தள்ளுபடி பொருட்கள்", "Active Offers"],
  kpiHub: ["உங்கள் மையம்", "Your Hub"],
  unsold: [
    "2 நாட்களுக்கு மேலாக விற்காமல் உள்ளது — தள்ளுபடியை மாற்றலாமா?",
    "Listed over 2 days — modify discount?",
  ],
  pick: ["பொருளைத் தேர்வு செய்க", "Select Produce"],
  editTitle: ["பொருள் விவரத்தைத் திருத்து", "Edit Produce Listing"],
  custom: ["பொருளின் பெயர் (தமிழ்)", "Item name (Tamil / Local)"],
  customEn: ["ஆங்கிலப் பெயர் (விருப்பம்)", "English name (optional)"],
  category: ["வகை", "Category"],
  price: ["ஒரு கிலோ விலை (₹)", "Price per kg (₹)"],
  qty: ["அளவு (கிலோ)", "Available stock (kg)"],
  discountLabel: ["தள்ளுபடி (%)", "Discount (%)"],
  modifyDiscount: ["தள்ளுபடி மாற்று (%)", "Modify Discount (%)"],
  applyDiscount: ["சேமி", "Apply"],
  photo: ["பொருளின் புகைப்படம் பதிவேற்றம்", "Upload Product Photo"],
  photoDrop: [
    "புகைப்படத்தை இங்கே இழுத்து விடவும் அல்லது கிளிக் செய்யவும்",
    "Click to browse or drag & drop product photo",
  ],
  photoHint: [
    "JPG, PNG, WEBP — தானாகவே அளவு சுருக்கப்படும்",
    "JPG, PNG, WEBP — automatically optimized",
  ],
  removePhoto: ["படத்தை நீக்கு", "Remove photo"],
  photoAdded: ["புகைப்படம் இணைக்கப்பட்டது", "Real farm photo attached"],
  photoDefault: ["மாதிரிப் படம் பயன்படுத்தப்படுகிறது", "Catalog produce photo"],
  save: ["சந்தையில் வெளியிடு", "Publish to Market"],
  update: ["மாற்றங்களைச் சேமி", "Save Changes"],
  cancel: ["ரத்து செய்", "Cancel"],

  // Cultural Scriptures
  scriptureLabel: [
    "தமிழ் இலக்கியம் • வேளாண் மரபு",
    "Tamil Scripture • Farming Heritage",
  ],
  prevVerse: ["முந்தைய குறள்", "Previous verse"],
  nextVerse: ["அடுத்த குறள்", "Next verse"],
};

const Ctx = createContext();
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(
    localStorage.getItem("uzhavan_lang") || "ta",
  );
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("uzhavan_theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    localStorage.setItem("uzhavan_lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("uzhavan_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  const t = (k) => T[k]?.[lang === "ta" ? 0 : 1] ?? k;

  return (
    <Ctx.Provider value={{ lang, setLang, theme, setTheme, toggleTheme, t }}>
      {children}
    </Ctx.Provider>
  );
}

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-pill" role="group" aria-label="Language switch">
      <button
        type="button"
        className={lang === "ta" ? "on" : ""}
        onClick={() => setLang("ta")}
      >
        தமிழ்
      </button>
      <button
        type="button"
        className={lang === "en" ? "on" : ""}
        onClick={() => setLang("en")}
      >
        English
      </button>
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme, t } = useLang();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      aria-label={t("switchTheme")}
      title={t("switchTheme")}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
      <span className="hide-xs">{isDark ? t("lightMode") : t("darkMode")}</span>
    </button>
  );
}
