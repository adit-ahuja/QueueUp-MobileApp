// src/navigation/RootNavigator.js
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import {selectIsAuthenticated, selectRole} from '../store/slices/authSlice';
import AuthNavigator       from './AuthNavigator';
import CustomerNavigator   from './CustomerNavigator';
import StallOwnerNavigator from './StallOwnerNavigator';

export default function RootNavigator() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const role            = useSelector(selectRole);

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : role === 'stall_owner' ? (
        // Krishna's DB uses 'stall_owner' (underscore)
        <StallOwnerNavigator />
      ) : (
        <CustomerNavigator />
      )}
    </NavigationContainer>
  );
}
