// server/data/sampleData.js
// Starting data for the in-memory store (Activity 5). All of it is fictional demo data.

// "YYYY-MM-DD" for `days` from today.
const dateFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

// ISO date-time for 6:00 PM, `days` from today (server's local time).
const deadlineFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(18, 0, 0, 0);
  return date.toISOString();
};

export const categories = [
  { id: 1, name: 'Fish' },
  { id: 2, name: 'Shrimp & Prawns' },
  { id: 3, name: 'Crabs & Lobsters' },
  { id: 4, name: 'Squid & Octopus' },
  { id: 5, name: 'Shellfish' },
  { id: 6, name: 'Seaweed' },
  { id: 7, name: 'Dried Seafood' },
];

const DAHICAN = { sellerId: 2, sellerName: 'Dahican Fresh Catch' };
const MATIAO = { sellerId: 3, sellerName: 'Matiao Fisherfolk Stall' };

// `day` = how many days from today the catch is available; the deadline is 6 PM the day before.
const rows = [
  { ...DAHICAN, categoryId: 1, name: 'Yellowfin Tuna', description: 'Hook-and-line yellowfin tuna, landed early morning. Cleaned and sliced on request.', price: 320, unit: 'kg', minOrderQty: 1, maxOrderQty: 10, quantityAvailable: 25, photo: 'tuna', fishingMethod: 'Hook-and-line', harvestLocation: 'Pujada Bay, off Dahican', day: 2 },
  { ...DAHICAN, categoryId: 1, name: 'Galunggong (Round Scad)', description: 'Fresh round scad, ideal for frying or paksiw.', price: 180, unit: 'kg', minOrderQty: 1, maxOrderQty: 15, quantityAvailable: 30, photo: 'galunggong', fishingMethod: 'Ring net (pukot)', harvestLocation: 'Pujada Bay', day: 1 },
  { ...DAHICAN, categoryId: 1, name: 'Bangus (Milkfish)', description: 'Medium-size milkfish, 3–4 pieces per kilo. Can be deboned on request.', price: 200, unit: 'kg', minOrderQty: 1, maxOrderQty: 10, quantityAvailable: 20, photo: 'bangus', fishingMethod: 'Pond-raised', harvestLocation: 'Matiao fishponds', day: 3 },
  { ...DAHICAN, categoryId: 4, name: 'Fresh Squid (Pusit)', description: 'Medium squid, cleaned on request. Great for adobo or grilling.', price: 280, unit: 'kg', minOrderQty: 0.5, maxOrderQty: 5, quantityAvailable: 12, photo: 'squid', fishingMethod: 'Night jigging', harvestLocation: 'Dahican coastal waters', day: 2 },
  { ...DAHICAN, categoryId: 3, name: 'Spiny Lobster', description: 'Live spiny lobster, about 400–500 g each. Pre-order at least one day ahead.', price: 650, unit: 'piece', minOrderQty: 1, maxOrderQty: 6, quantityAvailable: 8, photo: 'lobster', fishingMethod: 'Diving / traps', harvestLocation: 'Dahican reef', day: 3, allowDelivery: false },
  { ...MATIAO, categoryId: 2, name: 'Suahe Shrimp', description: 'Fresh suahe shrimp, sorted medium size.', price: 420, unit: 'kg', minOrderQty: 0.5, maxOrderQty: 5, quantityAvailable: 15, photo: 'shrimp', fishingMethod: 'Fine-mesh net', harvestLocation: 'Matiao estuary', day: 2 },
  { ...MATIAO, categoryId: 3, name: 'Alimasag (Blue Crab)', description: 'Fresh blue swimming crab, 4–6 pieces per kilo.', price: 350, unit: 'kg', minOrderQty: 1, maxOrderQty: 5, quantityAvailable: 18, photo: 'crab', fishingMethod: 'Traditional crab pots', harvestLocation: 'Matiao coastal waters', day: 1 },
  { ...MATIAO, categoryId: 6, name: 'Lato Seaweed', description: 'Fresh sea grapes, washed and packed in 250 g packs.', price: 60, unit: 'pack', minOrderQty: 1, maxOrderQty: 20, quantityAvailable: 60, photo: 'seaweed', fishingMethod: 'Hand-harvested', harvestLocation: 'Matiao seagrass beds', day: 1 },
  { ...MATIAO, categoryId: 7, name: 'Dried Danggit', description: 'Sun-dried rabbitfish, 250 g pack.', price: 150, unit: 'pack', minOrderQty: 1, maxOrderQty: 20, quantityAvailable: 45, photo: 'dried', fishingMethod: 'Sun-dried, hook-and-line', harvestLocation: 'Matiao', day: 5 },
  { ...MATIAO, categoryId: 5, name: 'Tahong (Green Mussels)', description: 'Fresh green mussels, cleaned and debearded.', price: 120, unit: 'kg', minOrderQty: 1, maxOrderQty: 10, quantityAvailable: 40, photo: 'mussels', fishingMethod: 'Rope culture', harvestLocation: 'Matiao bay farm', day: 2 },
  { ...MATIAO, categoryId: 1, name: 'Lapu-Lapu (Grouper)', description: 'Reef grouper, whole. Good for steaming or sinigang.', price: 450, unit: 'kg', minOrderQty: 1, maxOrderQty: 4, quantityAvailable: 10, photo: 'grouper', fishingMethod: 'Hook-and-line', harvestLocation: 'Matiao reef', day: 3 },
];

export const products = rows.map(({ photo, day, allowDelivery = true, ...fields }, index) => ({
  id: index + 1,
  ...fields,
  image: `img/products/${photo}.webp`,
  allowDelivery,
  allowPickup: true,
  availableDate: dateFromNow(day),
  preorderDeadline: deadlineFromNow(day - 1),
}));
