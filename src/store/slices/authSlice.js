// Слайс авторизации (Redux Toolkit).
// Управляет состоянием пользователя, токеном и статусом входа.
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authenticate, logout as authLogout } from '../../services/authService';

// Асинхронный вход: вызывает бэкенд, сохраняет токен, возвращает данные пользователя.
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ login, password }, { rejectWithValue }) => {
    try {
      const user = await authenticate(login, password);
      if (!user) {
        return rejectWithValue('Неверный логин или пароль.');
      }
      return user;
    } catch (error) {
      return rejectWithValue(error.message || 'Ошибка при входе.');
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      authLogout();
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Ошибка при входе.';
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
