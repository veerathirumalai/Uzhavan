// Tamil Nadu agricultural hub allocation and code-based proximity matching.
// Hubs sharing a district code prefix (e.g. CHE-01 & CHE-02) are nearby to each other.
// Distant districts (e.g. MDU-01 Madurai vs CHE-01 Chennai) are strictly excluded.

const HUBS = [
  {
    code: 'CHE-01',
    district: 'CHE',
    name_en: 'Chennai Central Hub',
    name_ta: 'சென்னை மத்திய மையம்',
    region_en: 'Chennai Metro',
    region_ta: 'சென்னை பெருநகரம்',
    lat: 13.0827,
    lng: 80.2707,
    places: ['chennai', 'சென்னை', 'anna nagar', 'அண்ணா நகர்', 'adyar', 'அடையாறு', 't nagar', 'தி.நகர்', 'tambaram', 'தாம்பரம்', 'velachery', 'வேளச்சேரி', 'avadi', 'ஆவடி', 'ambattur', 'அம்பத்தூர்', 'chromepet', 'குரோம்பேட்டை'],
  },
  {
    code: 'CHE-02',
    district: 'CHE',
    name_en: 'Chengalpattu & Kanchi Hub',
    name_ta: 'செங்கல்பட்டு & காஞ்சி மையம்',
    region_en: 'Chennai Metro',
    region_ta: 'சென்னை பெருநகரம்',
    lat: 12.8342,
    lng: 79.7036,
    places: ['chengalpattu', 'செங்கல்பட்டு', 'kanchipuram', 'காஞ்சிபுரம்', 'sriperumbudur', 'ஸ்ரீபெரும்புதூர்', 'oragadam', 'ஒரகடம்', 'mahabalipuram', 'மகாபலிபுரம்', 'maraimalai nagar'],
  },
  {
    code: 'MDU-01',
    district: 'MDU',
    name_en: 'Madurai Temple City Hub',
    name_ta: 'மதுரை மாநகர மையம்',
    region_en: 'Madurai Region',
    region_ta: 'மதுரை மண்டலம்',
    lat: 9.9252,
    lng: 78.1198,
    places: ['madurai', 'மதுரை', 'melur', 'மேலூர்', 'vadipatti', 'வாடிப்பட்டி', 'alanganallur', 'அலங்காநல்லூர்', 'mattuthavani', 'மாட்டுத்தாவணி'],
  },
  {
    code: 'MDU-02',
    district: 'MDU',
    name_en: 'Thirumangalam & Usilampatti Hub',
    name_ta: 'திருமங்கலம் & உசிலம்பட்டி மையம்',
    region_en: 'Madurai Region',
    region_ta: 'மதுரை மண்டலம்',
    lat: 9.8235,
    lng: 77.9866,
    places: ['thirumangalam', 'திருமங்கலம்', 'usilampatti', 'உசிலம்பட்டி', 'peraiyur', 'பேரையூர்', 'sholavandan', 'சோழவந்தான்'],
  },
  {
    code: 'CBE-01',
    district: 'CBE',
    name_en: 'Pollachi Agro Hub',
    name_ta: 'பொள்ளாச்சி வேளாண் மையம்',
    region_en: 'Kongu Region',
    region_ta: 'கொங்கு மண்டலம்',
    lat: 10.6589,
    lng: 77.0082,
    places: ['pollachi', 'பொள்ளாச்சி', 'anaimalai', 'ஆனைமலை', 'kinathukadavu', 'கிணத்துக்கடவு', 'valparai', 'வால்பாறை'],
  },
  {
    code: 'CBE-02',
    district: 'CBE',
    name_en: 'Coimbatore City Hub',
    name_ta: 'கோயம்புத்தூர் நகர மையம்',
    region_en: 'Kongu Region',
    region_ta: 'கொங்கு மண்டலம்',
    lat: 11.0168,
    lng: 76.9558,
    places: ['coimbatore', 'கோயம்புத்தூர்', 'கோவை', 'sulur', 'சூலூர்', 'annur', 'அன்னூர்', 'mettupalayam', 'மேட்டுப்பாளையம்'],
  },
  {
    code: 'ERD-01',
    district: 'ERD',
    name_en: 'Erode Turmeric Hub',
    name_ta: 'ஈரோடு மஞ்சள் மையம்',
    region_en: 'Erode Region',
    region_ta: 'ஈரோடு மண்டலம்',
    lat: 11.341,
    lng: 77.7172,
    places: ['erode', 'ஈரோடு', 'perundurai', 'பெருந்துறை', 'bhavani', 'பவானி', 'gobichettipalayam', 'கோபிசெட்டிபாளையம்', 'sathyamangalam', 'சத்தியமங்கலம்'],
  },
  {
    code: 'DGL-01',
    district: 'DGL',
    name_en: 'Dindigul & Palani Hub',
    name_ta: 'திண்டுக்கல் & பழனி மையம்',
    region_en: 'Dindigul Region',
    region_ta: 'திண்டுக்கல் மண்டலம்',
    lat: 10.3624,
    lng: 77.9695,
    places: ['dindigul', 'திண்டுக்கல்', 'palani', 'பழனி', 'oddanchatram', 'ஒட்டன்சத்திரம்', 'kodaikanal', 'கொடைக்கானல்', 'natham', 'நத்தம்'],
  },
  {
    code: 'TRY-01',
    district: 'TRY',
    name_en: 'Tiruchirappalli Cauvery Hub',
    name_ta: 'திருச்சி காவிரி மையம்',
    region_en: 'Cauvery Delta',
    region_ta: 'காவிரி டெல்டா',
    lat: 10.7905,
    lng: 78.7047,
    places: ['trichy', 'tiruchirappalli', 'திருச்சி', 'திருச்சிராப்பள்ளி', 'srirangam', 'ஸ்ரீரங்கம்', 'lalgudi', 'லால்குடி', 'manapparai', 'மணப்பாறை'],
  },
  {
    code: 'TNJ-01',
    district: 'TNJ',
    name_en: 'Thanjavur Paddy Hub',
    name_ta: 'தஞ்சாவூர் நெற்களஞ்சிய மையம்',
    region_en: 'Thanjavur Delta',
    region_ta: 'தஞ்சை மண்டலம்',
    lat: 10.787,
    lng: 79.1378,
    places: ['thanjavur', 'தஞ்சாவூர்', 'தஞ்சை', 'kumbakonam', 'கும்பகோணம்', 'papanasam', 'பாபநாசம்', 'pattukkottai', 'பட்டுக்கோட்டை'],
  },
  {
    code: 'SLM-01',
    district: 'SLM',
    name_en: 'Salem Mango Hub',
    name_ta: 'சேலம் மாங்கனி மையம்',
    region_en: 'Salem Region',
    region_ta: 'சேலம் மண்டலம்',
    lat: 11.6643,
    lng: 78.146,
    places: ['salem', 'சேலம்', 'attur', 'ஆத்தூர்', 'mettur', 'மேட்டூர்', 'yercaud', 'ஏற்காடு', 'omalur', 'ஓமலூர்'],
  },
  {
    code: 'TVL-01',
    district: 'TVL',
    name_en: 'Tirunelveli Tamirabarani Hub',
    name_ta: 'திருநெல்வேலி தாமிரபரணி மையம்',
    region_en: 'Nellai Region',
    region_ta: 'நெல்லை மண்டலம்',
    lat: 8.7139,
    lng: 77.7567,
    places: ['tirunelveli', 'திருநெல்வேலி', 'நெல்லை', 'palayamkottai', 'பாளையங்கோட்டை', 'ambasamudram', 'அம்பாசமுத்திரம்', 'tenkasi', 'தென்காசி'],
  },
  {
    code: 'VLR-01',
    district: 'VLR',
    name_en: 'Vellore Fort Hub',
    name_ta: 'வேலூர் கோட்டை மையம்',
    region_en: 'Vellore Region',
    region_ta: 'வேலூர் மண்டலம்',
    lat: 12.9165,
    lng: 79.1325,
    places: ['vellore', 'வேலூர்', 'katpadi', 'காட்பாடி', 'arcot', 'ஆற்காடு', 'ranipet', 'ராணிப்பேட்டை', 'gudiyatham', 'குடியாத்தம்'],
  },
  {
    code: 'KNY-01',
    district: 'KNY',
    name_en: 'Kanyakumari Cape Hub',
    name_ta: 'கன்னியாகுமரி மையம்',
    region_en: 'Kumari Region',
    region_ta: 'குமரி மண்டலம்',
    lat: 8.0883,
    lng: 77.5385,
    places: ['kanyakumari', 'கன்னியாகுமரி', 'nagercoil', 'நாகர்கோவில்', 'marthandam', 'மார்த்தாண்டம்', 'colachel', 'குளச்சல்'],
  },
];

const DEFAULT_HUB = 'TN-00';

const normalizeCode = (code = '') => String(code || '').trim().toUpperCase();

function assignHub(village = '') {
  const v = String(village).trim().toLowerCase();
  if (!v) return DEFAULT_HUB;
  const byCode = HUBS.find((h) => h.code.toLowerCase() === v);
  if (byCode) return byCode.code;
  return HUBS.find((h) => h.places.some((p) => v.includes(p)))?.code || DEFAULT_HUB;
}

// Nearby = hubs sharing the same district code prefix (e.g. CHE-01 & CHE-02; MDU-01 & MDU-02).
// Unknown areas or distant district prefixes match nothing.
function nearbyHubs(code = '') {
  const normalized = normalizeCode(code);
  const current = HUBS.find((h) => h.code === normalized);
  if (!current) return [];
  const siblings = HUBS.filter((h) => h.district === current.district && h.code !== current.code).map((h) => h.code);
  return [current.code, ...siblings];
}

function distanceKm(codeA, codeB) {
  const a = HUBS.find((h) => h.code === normalizeCode(codeA));
  const b = HUBS.find((h) => h.code === normalizeCode(codeB));
  if (!a || !b) return null;
  if (a.code === b.code) return 0;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

function getHubMeta(code = '') {
  const hub = HUBS.find((h) => h.code === normalizeCode(code));
  if (!hub) return null;
  return {
    code: hub.code,
    district: hub.district,
    name_en: hub.name_en,
    name_ta: hub.name_ta,
    region_en: hub.region_en,
    region_ta: hub.region_ta,
    nearby_codes: nearbyHubs(hub.code),
    places: hub.places,
  };
}

function listHubs() {
  return HUBS.map((h) => ({
    code: h.code,
    district: h.district,
    name_en: h.name_en,
    name_ta: h.name_ta,
    region_en: h.region_en,
    region_ta: h.region_ta,
    nearby_codes: nearbyHubs(h.code),
    places: h.places,
  }));
}

// Older accounts may hold a typed hub number: fall back to the village
const hubOf = (user) => {
  const normalized = normalizeCode(user?.hubNumber);
  return HUBS.some((h) => h.code === normalized) ? normalized : assignHub(user?.village);
};

module.exports = {
  HUBS,
  assignHub,
  nearbyHubs,
  distanceKm,
  getHubMeta,
  listHubs,
  hubOf,
  DEFAULT_HUB,
};
