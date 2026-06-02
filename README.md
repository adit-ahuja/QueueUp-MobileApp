# QueueUp — Mobile App

The React Native mobile app for QueueUp. Serves two distinct user roles — **customers** and **stall owners** — with completely separate navigation stacks. Customers browse stalls, order food, track their order in real time, and verify collection via the Ghost Order animated pattern. Stall owners manage their kitchen queue, update order statuses, manage their menu, and view sales summaries.

Built with React Native 0.73, Redux Toolkit, Socket.io, and the Razorpay React Native SDK. Communicates with the [Backend API](../QueueUp-Backend) on port 3000.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | React Native 0.73 |
| Navigation | React Navigation 6 (native stack + bottom tabs) |
| State | Redux Toolkit 2, redux-persist, AsyncStorage |
| Real-time | Socket.io client 4 |
| Payments | react-native-razorpay |
| Animations | react-native-reanimated 3, react-native-svg |
| HTTP | axios |
| UI | react-native-linear-gradient, react-native-modal, react-native-toast-message, react-native-vector-icons |
| Skeletons | react-native-skeleton-placeholder |

---

## Project Structure

```
src/
├── api/
│   └── ghostOrder.js          # Ghost Order API client — clock sync, pattern fetch
├── components/
│   └── common/
│       ├── GhostPattern.js    # Animated SVG ring pattern (collection verification)
│       └── index.js
├── constants/
│   └── theme.js               # Design tokens
├── hooks/
│   ├── useGhostPattern.js     # Manages pattern fetch, window refresh, collected state
│   ├── useOrderSocket.js      # Joins order room, dispatches Redux on status updates
│   └── useStallSocket.js      # Joins stall room, handles new_order events
├── navigation/
│   ├── RootNavigator.js       # Auth-gate + role-based root switch
│   ├── AuthNavigator.js       # Phone → OTP → Role select
│   ├── CustomerNavigator.js   # Bottom tabs: Home, Orders, Profile
│   └── StallOwnerNavigator.js # Bottom tabs: Dashboard, Orders, Menu, Profile
├── screens/
│   ├── auth/
│   │   ├── PhoneScreen.js         # Phone number input
│   │   ├── OTPScreen.js           # OTP input with auto-fill (via FCM silent message)
│   │   └── RoleSelectScreen.js    # Customer / Stall Owner selection
│   ├── customer/
│   │   ├── EventHomeScreen.js     # Event landing page with stall grid
│   │   ├── StallListScreen.js     # All stalls in an event
│   │   ├── StallMenuScreen.js     # Stall menu with add-to-cart
│   │   ├── ItemDetailScreen.js    # Item detail
│   │   ├── CartScreen.js          # Cart review
│   │   ├── CheckoutScreen.js      # Razorpay payment + order placement
│   │   ├── OrderTrackerScreen.js  # Live order status + Ghost Pattern (customer side)
│   │   ├── OrdersListScreen.js    # Order history
│   │   ├── SearchScreen.js        # NLP-powered menu search
│   │   ├── NotificationsScreen.js
│   │   ├── PaymentMethodsScreen.js
│   │   ├── SavedAddressesScreen.js
│   │   ├── PrivacySecurityScreen.js
│   │   └── ProfileScreen.js
│   └── stallowner/
│       ├── StallDashboardScreen.js    # Live order queue (kitchen view)
│       ├── StallOrderDetailScreen.js  # Order detail + Ghost Pattern (stall side) + status controls
│       ├── StallMenuMgmtScreen.js     # Add / edit / delete menu items
│       ├── SalesSummaryScreen.js      # Revenue and order stats
│       └── StallProfileScreen.js
├── services/
│   └── socket.js              # Socket.io singleton — connect, rooms, on/off, emit
├── store/
│   ├── index.js               # Redux store + redux-persist config
│   └── slices/
│       ├── authSlice.js       # isAuthenticated, role, token, user
│       ├── cartSlice.js       # Cart items, quantity management
│       └── ordersSlice.js     # Active orders, past orders, status updates
└── utils/
    └── api.js                 # Axios instance with base URL + auth token interceptor
```

---

## Prerequisites

- Node.js 18+
- React Native development environment set up ([official guide](https://reactnative.dev/docs/environment-setup))
  - Android: Android Studio, Java 17, Android SDK
  - iOS: Xcode 15+, CocoaPods
- The [QueueUp Backend API](../QueueUp-Backend) running locally or deployed

---

## Local Setup

### 1. Install JavaScript dependencies

```bash
npm install
```

### 2. Install iOS CocoaPods (macOS only)

```bash
cd ios && pod install && cd ..
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

```env
# Android emulator — use 10.0.2.2 to reach your machine's localhost
REACT_APP_API_URL=http://10.0.2.2:3000

# Physical device — use your machine's LAN IP
# REACT_APP_API_URL=http://192.168.X.X:3000

# Production
# REACT_APP_API_URL=https://your-backend.up.railway.app
```

### 4. Start Metro bundler

```bash
npm start
```

### 5. Run on device / emulator

```bash
npm run android    # Android emulator or connected device
npm run ios        # iOS simulator (macOS only)
```

---

## Authentication Flow

1. User enters phone number → `POST /api/auth/send-otp`
2. The NLP microservice delivers the OTP as a **silent FCM data message** — the app auto-fills the OTP field without showing a notification.
3. User submits OTP → `POST /api/auth/verify-otp` → JWT received → stored in Redux + AsyncStorage (redux-persist).
4. User selects role (Customer or Stall Owner).
5. `RootNavigator` reads `isAuthenticated` + `role` from Redux and renders the correct navigation stack.

---

## Navigation Structure

```
RootNavigator
├── AuthNavigator (if not authenticated)
│   └── Stack: Phone → OTP → RoleSelect
├── CustomerNavigator (role === 'customer')
│   └── Bottom Tabs
│       ├── Home (EventHome → StallList → StallMenu → ItemDetail)
│       ├── Cart → Checkout → OrderTracker
│       ├── Orders (OrdersList → OrderTracker)
│       └── Profile
└── StallOwnerNavigator (role === 'stall_owner')
    └── Bottom Tabs
        ├── Dashboard (live order queue → OrderDetail)
        ├── Menu (StallMenuMgmt)
        ├── Sales (SalesSummary)
        └── Profile
```

---

## Real-time Updates

All real-time communication goes through a Socket.io singleton (`src/services/socket.js`).

### Customer — `useOrderSocket(orderId)`

- Joins `order:<orderId>` room on mount.
- Listens for `order_status_update` → dispatches `updateOrderStatus` to Redux.
- `OrderTrackerScreen` re-renders automatically as the Redux slice updates.

### Stall Owner — `useStallSocket(stallId)`

- Joins `stall:<stallId>` room on mount.
- Listens for `new_order` → adds incoming orders to the dashboard queue.
- Listens for `order:collected` → removes collected orders from the active queue.

---

## Ghost Order — Collection Verification

Ghost Order prevents food theft by displaying a time-windowed animated pattern that both the customer's phone and the stall owner's screen must match before an order is handed over.

**Flow:**

1. On app startup, `syncServerClock()` (`src/api/ghostOrder.js`) calls `GET /api/ghost/time` to calculate a clock offset — correcting for device clock drift.
2. When an order reaches `ready` status, both `OrderTrackerScreen` (customer) and `StallOrderDetailScreen` (stall owner) mount the `GhostPattern` component using the `useGhostPattern(orderId, orderStatus)` hook.
3. Both screens call `GET /api/ghost/pattern/:orderId` — since they use the same server-side HMAC seed, they receive **identical** animated rings and 3-character center codes.
4. The pattern refreshes automatically when the time window expires (default: every 30 seconds) — screenshots are useless.
5. When the stall owner marks the order `collected`, the backend emits `order:collected` via Socket.io — both screens destroy the pattern immediately.

**`useGhostPattern` handles all states:**

| State | What happens |
|-------|-------------|
| Order not yet `ready` (409) | Polls every 3 seconds |
| Order `ready` | Shows pattern, schedules refresh before window expiry |
| Order `collected` (410 or socket event) | Sets `expired = true`, stops all timers |
| Network error | Shows error message, retries in 5 seconds |

---

## Redux Store

Three slices:

| Slice | Key state | Persisted |
|-------|-----------|-----------|
| `auth` | `isAuthenticated`, `role`, `token`, `user`, `phone` | ✓ AsyncStorage |
| `cart` | `items[]`, quantities | ✓ AsyncStorage |
| `orders` | `activeOrders[]`, `pastOrders[]` | ✓ AsyncStorage |

The `updateOrderStatus` action in `ordersSlice` moves orders from `activeOrders` to `pastOrders` when status becomes `collected` or `cancelled`.

---

## Menu Search (NLP-powered)

`SearchScreen` calls `POST /search/menu` on the [NLP microservice](../QueueUp-NLP) with the user's raw query and the current stall's menu items. The NLP service handles spelling correction, dietary filtering, price constraints, and semantic ranking — the app just displays the sorted results and any auto-corrections.

---

## Organiser Dashboard (Web)

A standalone web dashboard for event organisers is included at `organiser-dashboard/index.html`. It is a self-contained HTML file that does not require a build step — open it directly in a browser or serve it statically.
