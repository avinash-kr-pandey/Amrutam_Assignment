export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  image: string;
  category: string;
  rating: number;
  availability: boolean;
  tags: string[];
}

const CATEGORIES = [
  'Hair Care',
  'Skin Care',
  'Immunity Boosters',
  'Ayurvedic Oils',
  'Wellness & Nutrition',
  'Digestion & Stomach',
  'Personal Care',
];

const PRODUCT_PREFIX = ['Ayush', 'Amrutam', 'Kottakkal', 'Patanjali', 'Dabur', 'Himalaya', 'Baidyanath'];
const PRODUCT_NOUN = ['Chyawanprash', 'Hair Oil', 'Face Serum', 'Ashwagandha Capsule', 'Triphala Powder', 'Aloe Vera Gel', 'Honey', 'Tulsi Drops', 'Kumkumadi Tailam'];

const TAGS = ['Organic', 'Natural', 'Sulfate-Free', 'Clinically Tested', 'Immunity Boost', 'Skin Glow', 'Digestive Care'];

export function generateProduct(idNum: number): Product {
  const catIndex = idNum % CATEGORIES.length;
  const prefixIndex = (idNum * 3) % PRODUCT_PREFIX.length;
  const nounIndex = (idNum * 7) % PRODUCT_NOUN.length;
  const basePrice = 120 + (idNum % 76) * 20; // 120 to 1640 INR
  const originalPrice = Math.floor(basePrice * (1.1 + (idNum % 5) * 0.08)); // Original price is 10% to 50% higher
  const rating = parseFloat((3.5 + ((idNum * 9) % 16) / 10).toFixed(1)); // 3.5 to 5.0
  const isAvailable = idNum % 30 !== 0; // 96.6% are available, a few are out of stock

  const name = `${PRODUCT_PREFIX[prefixIndex]} ${PRODUCT_NOUN[nounIndex]} (Batch #${idNum})`;
  const description = `This premium Ayurvedic product is carefully formulated using natural extracts. It is designed to promote long-term vitality, restore balance, and maintain holistic well-being according to ancient texts.`;

  // tags
  const tagList = [
    TAGS[idNum % TAGS.length],
    TAGS[(idNum + 2) % TAGS.length],
  ];

  return {
    id: `prod-${idNum}`,
    name,
    description,
    price: basePrice,
    originalPrice,
    image: '', // Render custom mock visual/placeholder in UI
    category: CATEGORIES[catIndex],
    rating,
    availability: isAvailable,
    tags: Array.from(new Set(tagList)),
  };
}

export function getProductsList(
  page: number,
  limit: number,
  search: string,
  filters: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    availabilityOnly?: boolean;
  },
  sorting: 'price_asc' | 'price_desc' | 'rating' | 'name' | 'default'
): { products: Product[]; total: number } {
  // Let's generate and filter dynamically. Scanning 20,000 items in memory takes about 2-4ms, which is extremely fast and will not freeze any thread.
  const all: Product[] = [];
  for (let i = 1; i <= 20000; i++) {
    all.push(generateProduct(i));
  }

  let filtered = all;

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s));
  }

  if (filters.category) {
    filtered = filtered.filter((p) => p.category === filters.category);
  }

  if (filters.minPrice !== undefined) {
    filtered = filtered.filter((p) => p.price >= (filters.minPrice || 0));
  }

  if (filters.maxPrice !== undefined) {
    filtered = filtered.filter((p) => p.price <= (filters.maxPrice || 99999));
  }

  if (filters.minRating !== undefined) {
    filtered = filtered.filter((p) => p.rating >= (filters.minRating || 0));
  }

  if (filters.availabilityOnly) {
    filtered = filtered.filter((p) => p.availability);
  }

  // Sorting
  if (sorting === 'price_asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sorting === 'price_desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sorting === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sorting === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return {
    products: paginated,
    total: filtered.length,
  };
}
