import { init, i } from '@instantdb/react-native';

// Use environment variable, fallback to placeholder if not set
export const APP_ID = process.env.EXPO_PUBLIC_INSTANTDB_APP_ID || '00000000-0000-0000-0000-000000000000';

// Define the data schema
const schema = i.schema({
  entities: {
    users: i.entity({
      email: i.string(),
      investorType: i.string(), // e.g. "Flipper", "Buy & Hold", "Developer"
    }),
    neighborhoods: i.entity({
      name: i.string(),
      city: i.string(),
      basePrice: i.number(),
      // Adding raw signals for MVP simulation
      infrastructureScore: i.number(),
      developmentScore: i.number(),
      commercialScore: i.number(),
      populationScore: i.number(),
      trend: i.string(), // "rising", "stable", "declining"
      lat: i.number(),
      lng: i.number(),
    }),
    signals: i.entity({
      neighborhoodId: i.string(),
      type: i.string(), // "Infrastructure", "Development", "Commercial", "Population"
      description: i.string(),
      timestamp: i.number(),
      impactScore: i.number(), // 0 to 100
    }),
    watchlists: i.entity({
      userId: i.string(),
      neighborhoodId: i.string(),
      addedAt: i.number(),
    }),
  },
});

export const db = init({ appId: APP_ID, schema });

// Helper to calculate the overall Growth Potential Score
export function calculateGrowthScore(
  infrastructure: number,
  development: number,
  commercial: number,
  population: number
): number {
  return (
    0.35 * infrastructure +
    0.3 * development +
    0.2 * commercial +
    0.15 * population
  );
}

// Simulated mock data with valid UUIDv4s
const N_AUSTIN = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
const N_RALEIGH = 'b0e4c6c0-42f0-4c38-8c01-7992c73229b1';
const N_SEATTLE = '61f6c4c0-761e-450b-8d19-482a5135111b';
const N_LUSAKA = '68f6c4c0-761e-450b-8d19-482a5135111b';

export const MOCK_NEIGHBORHOODS = [
  {
    id: N_AUSTIN,
    name: 'East Downtown',
    city: 'Austin',
    basePrice: 450000,
    infrastructureScore: 85,
    developmentScore: 70,
    commercialScore: 90,
    populationScore: 80,
    trend: 'rising',
    lat: 30.2672,
    lng: -97.7431,
  },
  {
    id: N_RALEIGH,
    name: 'North Hills',
    city: 'Raleigh',
    basePrice: 620000,
    infrastructureScore: 60,
    developmentScore: 80,
    commercialScore: 65,
    populationScore: 90,
    trend: 'rising',
    lat: 35.8364,
    lng: -78.6416,
  },
  {
    id: N_SEATTLE,
    name: 'South Lake',
    city: 'Seattle',
    basePrice: 850000,
    infrastructureScore: 40,
    developmentScore: 30,
    commercialScore: 50,
    populationScore: 60,
    trend: 'stable',
    lat: 47.6253,
    lng: -122.3394,
  },
  {
    id: N_LUSAKA,
    name: 'Chongwe / Silverest',
    city: 'Lusaka',
    basePrice: 120000, // USD
    infrastructureScore: 75,
    developmentScore: 90,
    commercialScore: 80,
    populationScore: 95,
    trend: 'rising',
    lat: -15.3875,
    lng: 28.3228,
  },
];

export const MOCK_SIGNALS = [
  {
    id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
    neighborhoodId: N_AUSTIN,
    type: 'Infrastructure',
    description: 'New light rail expansion approved connecting to downtown',
    timestamp: Date.now() - 86400000,
    impactScore: 85,
  },
  {
    id: '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed',
    neighborhoodId: N_AUSTIN,
    type: 'Commercial',
    description: 'Whole Foods signing lease for new mixed-use center',
    timestamp: Date.now() - 172800000,
    impactScore: 90,
  },
  {
    id: '109156be-c4fb-41ea-b1b4-efe1671c5836',
    neighborhoodId: N_RALEIGH,
    type: 'Population',
    description: 'Rental inquiry spike detected: +34% YoY',
    timestamp: Date.now() - 43200000,
    impactScore: 75,
  },
  {
    id: '6b29fc40-cb47-1038-b541-026038148b11',
    neighborhoodId: N_RALEIGH,
    type: 'Development',
    description: '3 new high-density residential permits approved',
    timestamp: Date.now() - 259200000,
    impactScore: 80,
  },
  {
    id: 'lusaka-s1',
    neighborhoodId: N_LUSAKA,
    type: 'Infrastructure',
    description: "Expansion of Leopard's Hill Road drastically reducing commute to Lusaka East.",
    timestamp: Date.now() - 43200000,
    impactScore: 88,
  },
  {
    id: 'lusaka-s2',
    neighborhoodId: N_LUSAKA,
    type: 'Development',
    description: 'New Silverest Gardens residential phase announced with high pre-sales.',
    timestamp: Date.now() - 86400000,
    impactScore: 82,
  },
];

export function seedDatabase() {
  const txs: any[] = [];
  
  MOCK_NEIGHBORHOODS.forEach(n => {
    txs.push(db.tx.neighborhoods[n.id].update({
      name: n.name,
      city: n.city,
      basePrice: n.basePrice,
      infrastructureScore: n.infrastructureScore,
      developmentScore: n.developmentScore,
      commercialScore: n.commercialScore,
      populationScore: n.populationScore,
      trend: n.trend,
      lat: n.lat,
      lng: n.lng,
    }));
  });

  MOCK_SIGNALS.forEach(s => {
    txs.push(db.tx.signals[s.id].update({
      neighborhoodId: s.neighborhoodId,
      type: s.type,
      description: s.description,
      timestamp: s.timestamp,
      impactScore: s.impactScore,
    }));
  });

  db.transact(txs);
  console.log("Seeding triggered!");
}
