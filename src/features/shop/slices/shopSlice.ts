import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../data/mockProducts';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface ShopState {
  cart: CartItem[];
  wishlist: string[]; // List of product IDs
}

const initialState: ShopState = {
  cart: [],
  wishlist: [],
};

const shopSlice = createSlice({
  name: 'shop',
  initialState,
  reducers: {
    setCart(state, action: PayloadAction<CartItem[]>) {
      state.cart = action.payload;
    },
    setWishlist(state, action: PayloadAction<string[]>) {
      state.wishlist = action.payload;
    },
    addToCart(state, action: PayloadAction<Product>) {
      const existing = state.cart.find((item) => item.product.id === action.payload.id);
      if (existing) {
        if (action.payload.availability) {
          existing.quantity += 1;
        }
      } else {
        if (action.payload.availability) {
          state.cart.push({ product: action.payload, quantity: 1 });
        }
      }
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.cart = state.cart.filter((item) => item.product.id !== action.payload);
    },
    updateQuantity(state, action: PayloadAction<{ productId: string; delta: number }>) {
      const item = state.cart.find((i) => i.product.id === action.payload.productId);
      if (item) {
        item.quantity += action.payload.delta;
        if (item.quantity <= 0) {
          state.cart = state.cart.filter((i) => i.product.id !== action.payload.productId);
        }
      }
    },
    toggleWishlist(state, action: PayloadAction<string>) {
      const idx = state.wishlist.indexOf(action.payload);
      if (idx !== -1) {
        state.wishlist.splice(idx, 1);
      } else {
        state.wishlist.push(action.payload);
      }
    },
    clearCart(state) {
      state.cart = [];
    },
  },
});

export const {
  setCart,
  setWishlist,
  addToCart,
  removeFromCart,
  updateQuantity,
  toggleWishlist,
  clearCart,
} = shopSlice.actions;

export default shopSlice.reducer;
export type { ShopState };
export const selectCartSubtotal = (state: { shop: ShopState }) =>
  state.shop.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

export const selectCartTotal = (state: { shop: ShopState }) => {
  const subtotal = selectCartSubtotal(state);
  const discount = subtotal > 1000 ? Math.floor(subtotal * 0.1) : 0; // 10% discount on orders above 1000 INR
  const deliveryFee = subtotal > 0 && subtotal < 500 ? 50 : 0; // Free delivery above 500 INR
  return subtotal - discount + deliveryFee;
};
