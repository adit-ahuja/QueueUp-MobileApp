// App.js
import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {Provider, useDispatch, useSelector} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import {store, persistor} from './src/store';
import RootNavigator from './src/navigation/RootNavigator';
import {logout, selectToken} from './src/store/slices/authSlice';
import {syncServerClock} from './src/api/ghostOrder'; // ← Ghost Order clock sync

// Clears stale Firebase tokens on startup.
// Krishna's JWTs start with 'ey' and are 3 parts separated by dots.
// Firebase tokens are also JWTs but were signed with a different secret —
// any persisted token from before the migration will fail API calls.
// This component logs out if the token looks like it was issued before
// our migration (simple heuristic: check if it decodes a 'firebase' field).
function AuthGuard({children}) {
  const dispatch = useDispatch();
  const token    = useSelector(selectToken);

  useEffect(() => {
    if (!token) return;
    try {
      // Decode JWT payload (middle part)
      const payload = JSON.parse(atob(token.split('.')[1]));
      // Firebase tokens have 'firebase' key in payload, Krishna's don't
      if (payload.firebase || payload.provider_id) {
        dispatch(logout());
      }
    } catch {
      // Malformed token — clear it
      dispatch(logout());
    }
  }, []);

  // One-time clock sync with Pushpak's server so Ghost Order
  // time windows stay aligned regardless of device clock drift.
  useEffect(() => {
    syncServerClock();
  }, []);

  return children;
}

export default function App() {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <AuthGuard>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <RootNavigator />
            <Toast />
          </AuthGuard>
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}
