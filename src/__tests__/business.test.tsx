import shopReducer, {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  selectCartSubtotal,
  selectCartTotal,
} from '../features/shop/slices/shopSlice';
import consultationReducer, {
  addBooking,
  enqueueOfflineBooking,
  cancelBookingInStore,
} from '../features/consultations/slices/consultationSlice';
import { getDoctorsList } from '../features/consultations/data/mockDoctors';
import { getProductsList } from '../features/shop/data/mockProducts';
import { getGroupedRecords } from '../features/health-records/data/mockRecords';

describe('Shop Cart Redux Actions & Selectors', () => {
  const dummyProduct = {
    id: 'prod-1',
    name: 'Amrutam Chyawanprash',
    description: 'Chyawanprash details',
    price: 400,
    originalPrice: 500,
    image: '',
    category: 'Immunity Boosters',
    rating: 4.8,
    availability: true,
    tags: ['Organic'],
  };

  const dummyProduct2 = {
    id: 'prod-2',
    name: 'Amrutam Hair Oil',
    description: 'Hair oil details',
    price: 800,
    originalPrice: 900,
    image: '',
    category: 'Hair Care',
    rating: 4.6,
    availability: true,
    tags: ['Natural'],
  };

  it('should add items to the cart', () => {
    const initialState = { cart: [], wishlist: [] };
    const nextState = shopReducer(initialState, addToCart(dummyProduct));
    expect(nextState.cart.length).toBe(1);
    expect(nextState.cart[0].product.id).toBe('prod-1');
    expect(nextState.cart[0].quantity).toBe(1);
  });

  it('should update quantities and remove item when quantity hits zero', () => {
    const stateWithItem = {
      cart: [{ product: dummyProduct, quantity: 2 }],
      wishlist: [],
    };
    
    // Increment quantity
    let state = shopReducer(stateWithItem, updateQuantity({ productId: 'prod-1', delta: 1 }));
    expect(state.cart[0].quantity).toBe(3);

    // Decrement quantity
    state = shopReducer(state, updateQuantity({ productId: 'prod-1', delta: -2 }));
    expect(state.cart[0].quantity).toBe(1);

    // Decrement to zero (removes from list)
    state = shopReducer(state, updateQuantity({ productId: 'prod-1', delta: -1 }));
    expect(state.cart.length).toBe(0);
  });

  it('should calculate correct subtotals and discounts', () => {
    const state = {
      shop: {
        cart: [
          { product: dummyProduct, quantity: 2 }, // 2 * 400 = 800
          { product: dummyProduct2, quantity: 1 }, // 1 * 800 = 800
        ],
        wishlist: [],
      },
    };

    const subtotal = selectCartSubtotal(state);
    expect(subtotal).toBe(1600);

    // Bulk discount of 10% is active for orders above 1000 INR
    // 1600 - 160 = 1440. Since subtotal >= 500, delivery is free.
    const total = selectCartTotal(state);
    expect(total).toBe(1440);
  });
});

describe('Consultation Slices & Bookings Logic', () => {
  it('should add local bookings and enqueued offline requests', () => {
    const initialState = { bookings: [], offlineQueue: [] };
    const booking = {
      id: 'book-1',
      doctorId: 'doc-1',
      doctorName: 'Dr. Nair',
      specialization: 'Panchakarma',
      date: '2026-08-30',
      timeSlot: '10:00 AM',
      status: 'confirmed' as const,
      createdAt: new Date().toISOString(),
    };

    let state = consultationReducer(initialState, addBooking(booking));
    expect(state.bookings.length).toBe(1);
    expect(state.bookings[0].status).toBe('confirmed');

    // Queue booking request offline
    const offlineRequest = {
      id: 'book-2',
      doctorId: 'doc-2',
      doctorName: 'Dr. Sharma',
      specialization: 'Kayachikitsa',
      date: '2026-08-31',
      timeSlot: '11:00 AM',
    };

    state = consultationReducer(state, enqueueOfflineBooking(offlineRequest));
    expect(state.offlineQueue.length).toBe(1);
    // Added to bookings in pending_sync status
    expect(state.bookings[0].status).toBe('pending_sync');
  });

  it('should cancel appointments correctly', () => {
    const stateWithBooking = {
      bookings: [
        {
          id: 'book-1',
          doctorId: 'doc-1',
          doctorName: 'Dr. Nair',
          specialization: 'Panchakarma',
          date: '2026-08-30',
          timeSlot: '10:00 AM',
          status: 'confirmed' as const,
          createdAt: new Date().toISOString(),
        },
      ],
      offlineQueue: [],
    };

    const state = consultationReducer(stateWithBooking, cancelBookingInStore('book-1'));
    expect(state.bookings[0].status).toBe('cancelled');
  });
});

describe('Data Filtering & Sorting Operations', () => {
  it('should retrieve filtered doctor list from mock dataset', () => {
    const searchRes = getDoctorsList(1, 10, 'Sharma', {});
    expect(searchRes.doctors.length).toBeGreaterThan(0);
    searchRes.doctors.forEach((doc) => {
      expect(doc.name.toLowerCase()).toContain('sharma');
    });

    const categoryRes = getDoctorsList(1, 10, '', { specialization: 'Nadi Pariksha (Pulse Diagnosis)' });
    categoryRes.doctors.forEach((doc) => {
      expect(doc.specialization).toBe('Nadi Pariksha (Pulse Diagnosis)');
    });
  });

  it('should sort products correctly in mock dataset', () => {
    const listAsc = getProductsList(1, 10, '', {}, 'price_asc');
    expect(listAsc.products[0].price).toBeLessThanOrEqual(listAsc.products[1].price);

    const listDesc = getProductsList(1, 10, '', {}, 'price_desc');
    expect(listDesc.products[0].price).toBeGreaterThanOrEqual(listDesc.products[1].price);
  });

  it('should group health records chronologically by month and year', () => {
    const grouped = getGroupedRecords('', 'All');
    const groupKeys = Object.keys(grouped);
    expect(groupKeys.length).toBeGreaterThan(0);
    // Checking key format e.g. "August 2026"
    expect(groupKeys[0]).toMatch(/^[A-Z][a-z]+ \d{4}$/);
  });
});
