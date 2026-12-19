// src/js/data.js
// Sample data used by the front end until the Express API exists (Activity 5).
// All sellers, products and places are fictional demo data from the IsdaDiretso seed.

// Returns an ISO date-time string `days` from today at the given hour (local time),
// so the sample listings always have upcoming availability dates.
const daysFromNow = (days, hour = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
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

export const units = ['kg', 'pack', 'piece'];

export const images = [
  'tuna', 'galunggong', 'bangus', 'squid', 'lobster', 'shrimp', 'crab',
  'seaweed', 'dried', 'mussels', 'grouper', 'marlin', 'octopus',
].map((name) => `img/products/${name}.webp`);

const listing = (id, sellerId, sellerName, categoryId, name, description, price, unit,
  minOrderQty, maxOrderQty, quantityAvailable, image, fishingMethod, harvestLocation, day) => ({
  id,
  sellerId,
  sellerName,
  categoryId,
  name,
  description,
  price,
  unit,
  minOrderQty,
  maxOrderQty,
  quantityAvailable,
  allowDelivery: unit !== 'piece',
  allowPickup: true,
  image: `img/products/${image}.webp`,
  fishingMethod,
  harvestLocation,
  availableDate: daysFromNow(day, 6),
  preorderDeadline: daysFromNow(day - 1, 18),
});

const DAHICAN = 'Dahican Fresh Catch';
const MATIAO = 'Matiao Fisherfolk Stall';

export const products = [
  listing(1, 2, DAHICAN, 1, 'Yellowfin Tuna', 'Hook-and-line yellowfin tuna, landed early morning. Cleaned and sliced on request.', 320, 'kg', 1, 10, 25, 'tuna', 'Hook-and-line', 'Pujada Bay, off Dahican', 2),
  listing(2, 2, DAHICAN, 1, 'Galunggong (Round Scad)', 'Fresh round scad, ideal for frying or paksiw.', 180, 'kg', 1, 15, 30, 'galunggong', 'Ring net (pukot)', 'Pujada Bay', 1),
  listing(3, 2, DAHICAN, 1, 'Bangus (Milkfish)', 'Medium-size milkfish, 3–4 pieces per kilo. Can be deboned on request.', 200, 'kg', 1, 10, 20, 'bangus', 'Pond-raised', 'Matiao fishponds', 3),
  listing(4, 2, DAHICAN, 4, 'Fresh Squid (Pusit)', 'Medium squid, cleaned on request. Great for adobo or grilling.', 280, 'kg', 0.5, 5, 12, 'squid', 'Night jigging', 'Dahican coastal waters', 2),
  listing(5, 2, DAHICAN, 3, 'Spiny Lobster', 'Live spiny lobster, about 400–500 g each. Pre-order at least one day ahead.', 650, 'piece', 1, 6, 8, 'lobster', 'Diving / traps', 'Dahican reef', 3),
  listing(6, 3, MATIAO, 2, 'Suahe Shrimp', 'Fresh suahe shrimp, sorted medium size.', 420, 'kg', 0.5, 5, 15, 'shrimp', 'Fine-mesh net', 'Matiao estuary', 2),
  listing(7, 3, MATIAO, 3, 'Alimasag (Blue Crab)', 'Fresh blue swimming crab, 4–6 pieces per kilo.', 350, 'kg', 1, 5, 18, 'crab', 'Traditional crab pots', 'Matiao coastal waters', 1),
  listing(8, 3, MATIAO, 6, 'Lato Seaweed', 'Fresh sea grapes, washed and packed in 250 g packs.', 60, 'pack', 1, 20, 60, 'seaweed', 'Hand-harvested', 'Matiao seagrass beds', 1),
  listing(9, 3, MATIAO, 7, 'Dried Danggit', 'Sun-dried rabbitfish, 250 g pack.', 150, 'pack', 1, 20, 45, 'dried', 'Sun-dried, hook-and-line', 'Matiao', 5),
  listing(10, 3, MATIAO, 5, 'Tahong (Green Mussels)', 'Fresh green mussels, cleaned and debearded.', 120, 'kg', 1, 10, 40, 'mussels', 'Rope culture', 'Matiao bay farm', 2),
  listing(11, 3, MATIAO, 1, 'Lapu-Lapu (Grouper)', 'Reef grouper, whole. Good for steaming or sinigang.', 450, 'kg', 1, 4, 10, 'grouper', 'Hook-and-line', 'Matiao reef', 3),
];
