import { configureStore, combineReducers } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import consultationReducer, { setBookings, clearOfflineQueue, enqueueOfflineBooking } from '../features/consultations/slices/consultationSlice';
import shopReducer, { setCart, setWishlist } from '../features/shop/slices/shopSlice';
import { logger } from '../utils/logger';

const rootReducer = combineReducers({
  consultations: consultationReducer,
  shop: shopReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// PERSISTENCE KEYS
const CART_PERSIST_KEY = '@amrutam_cart';
const WISHLIST_PERSIST_KEY = '@amrutam_wishlist';
const BOOKINGS_PERSIST_KEY = '@amrutam_bookings';
const OFFLINE_QUEUE_PERSIST_KEY = '@amrutam_offline_queue';

// Save helper
export const saveStateToStorage = async (state: RootState) => {
  try {
    await AsyncStorage.multiSet([
      [CART_PERSIST_KEY, JSON.stringify(state.shop.cart)],
      [WISHLIST_PERSIST_KEY, JSON.stringify(state.shop.wishlist)],
      [BOOKINGS_PERSIST_KEY, JSON.stringify(state.consultations.bookings)],
      [OFFLINE_QUEUE_PERSIST_KEY, JSON.stringify(state.consultations.offlineQueue)],
    ]);
  } catch (e) {
    logger.error('Store: Failed to persist state to storage', e);
  }
};

// Load helper
export const loadStateFromStorage = async () => {
  try {
    const results = await AsyncStorage.multiGet([
      CART_PERSIST_KEY,
      WISHLIST_PERSIST_KEY,
      BOOKINGS_PERSIST_KEY,
      OFFLINE_QUEUE_PERSIST_KEY,
    ]);

    const cartStr = results[0][1];
    const wishlistStr = results[1][1];
    const bookingsStr = results[2][1];
    const offlineQueueStr = results[3][1];

    if (cartStr) {
      store.dispatch(setCart(JSON.parse(cartStr)));
    }
    if (wishlistStr) {
      store.dispatch(setWishlist(JSON.parse(wishlistStr)));
    }
    if (bookingsStr) {
      store.dispatch(setBookings(JSON.parse(bookingsStr)));
    }
    if (offlineQueueStr) {
      const parsedQueue = JSON.parse(offlineQueueStr);
      // Re-enqueue all
      parsedQueue.forEach((item: any) => {
        store.dispatch(enqueueOfflineBooking(item));
      });
    }
  } catch (e) {
    logger.error('Store: Failed to load state from storage', e);
  }
};

// Subscribe to store changes to persist data
store.subscribe(() => {
  saveStateToStorage(store.getState());
});
