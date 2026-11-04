// Селекторы авторизации с мемоизацией (createSelector из Redux Toolkit / Reselect).
// Позволяют избежать лишних пересчётов производных данных при рендере компонентов.
import { createSelector } from '@reduxjs/toolkit';

// Базовый селектор состояния auth.
export const selectAuthState = (state) => state.auth;

// Мемоизированные селекторы.
export const selectUser = createSelector(
  [selectAuthState],
  (auth) => auth.user
);

export const selectIsAuthenticated = createSelector(
  [selectAuthState],
  (auth) => auth.isAuthenticated
);

export const selectAuthLoading = createSelector(
  [selectAuthState],
  (auth) => auth.loading
);

export const selectAuthError = createSelector(
  [selectAuthState],
  (auth) => auth.error
);
