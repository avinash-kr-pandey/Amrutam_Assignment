# Amrutam Senior React Native Assignment

This repository contains the complete implementation of the Senior React Native Assignment for Amrutam. It is a highly optimized, production-oriented React Native application built with **Expo 57**, **TypeScript**, and **Redux Toolkit**.

---

## 1. Architectural Decisions

We used a **modular feature-first architecture** to separate concerns and scale development:
- **`src/api/`**: Network abstraction layer simulating server-side latencies, transient timeouts, error rates (5%), and authentication/session expirations.
- **`src/components/`**: Central reusable design system (Buttons, Input, SearchBar, Card, Chip, Toast/Alert system, skeleton load animation placeholders, and a global Error Boundary fallback wrapper).
- **`src/features/`**: Specific domain modules containing UI Screens, subcomponents, data slices, and mock engines:
  - `consultations/`: Doctor Listing (5,000 items), Search, Filters, Slots booking conflict validations, offline-first scheduling, and Upcoming bookings cancellation.
  - `shop/`: Products listing grid (20,000 items), chunked infinite scrolling, multi-filtering, sorting, persistent offline cart, and Checkout summaries.
  - `health-records/`: Section chronological timeline (10,000 items) grouped by Month & Year, category filters, and Attachment image/PDF previews.
- **`src/store/`**: Configuration for Redux Store, AsyncStorage persistence, and the synchronization engine.
- **`src/theme/`**: Theme context toggler persisting light/dark modes locally.

### State Management Choice
We selected **Redux Toolkit** because it is clean, predictable, and integrates seamlessly with middleware. It manages:
1. **Persistent State**: Persistent Cart, Wishlist, Theme preferences, offline booking request queue, and booking history.
2. **Offline Queue**: Tracks offline booking operations locally, matching local states in a `'pending_sync'` state.

---

## 2. Performance Optimizations

To comfortably support **5,000 doctors**, **20,000 products**, and **10,000 health records**, we applied the following optimizations:
- **O(1) Memory Footprint Data Generation**: Large datasets are generated **deterministically on the fly** via mathematical modulo hashing based on item IDs. This keeps the bundle size extremely small and memory overhead minimal during searches and paging.
- **Virtualized Rendering**: Using `FlatList` and `SectionList` with optimized configuration parameters (`initialNumToRender={10}`, `maxToRenderPerBatch={10}`, `windowSize={5}`) to prevent UI lag.
- **Chunked Pagination (Infinite Scroll)**: Products are fetched in pages of 20 items.
- **Memoized Calculations**: We use React's `useMemo`, `useCallback`, and Redux selectors (like `selectCartTotal`) to prevent redundant renders of lists and heavy components.

---

## 3. Offline & Sync Strategy

- **Cached Responses**: App states are synced to `AsyncStorage` automatically on every change.
- **Offline Cart**: Add/remove and quantity modifiers work fully offline.
- **Booking Queue**: Offline bookings validate locally (slot conflicts, double booking), add to the Redux queue, and display as `'pending_sync'` in the Upcoming screen.
- **Automatic Sync Engine**: Using `@react-native-community/netinfo`, the app listens for network connectivity restoration. It then automatically processes the queue, checking for conflicts or expiration (slots past booking time are cancelled with warnings) and updates booking status to `'confirmed'`.
- **AppState Sync Trigger**: Listens to app activation states to trigger a queue synchronization review whenever returning from the background.

---

## 4. Reliability & Failure Handling

- **Simulated Failures**: Configured in `src/config/env.ts` (transient errors at 5%, session expiry after inactivity).
- **Graceful Fallbacks**: Raw error strings are normalized into user-friendly alerts. Fallbacks are set for empty responses, partial data fields, and invalid mock payloads.
- **Global Error Boundary**: Recovers rendering failures with clean error fallback screens and retry actions.

---

## 5. Bonus Features

1. **Deep Linking**: Configured linking schemes for:
   - `amrutam://doctor/:doctorId` (Doctor Details Screen)
   - `amrutam://product/:productId` (Product Details Screen)
   - `amrutam://health-record/:recordId` (Health Record Details Screen)
2. **Performance Monitoring**: Timers tracked inside `src/utils/perfMonitor.ts` logging screen loading speeds, list render times, and API delays.
3. **Background Synchronization**: Integrated AppState change listeners. Restoring active states triggers automated synchronization updates.

---

## 6. How to Run & Test

### Installation
```bash
# Install packages (peer conflicts resolved using --legacy-peer-deps)
npm install --legacy-peer-deps
```

### Execution
```bash
# Run web client
npm run web

# Start Expo dev server
npm run start
```

### Testing
```bash
# Run Jest tests
npm run test
```
The test suite compiles with a custom fast configuration and mock setups under `src/__tests__/`, covering cart operations, sorting, filters, slot conflicts, chronological groupings, and a simulated E2E booking flow.
All 9 test suites pass successfully.
