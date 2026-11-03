// Слайс оборудования (Redux Toolkit).
// Управляет списком оборудования, категориями, состояниями загрузки и ошибками.
// Все асинхронные операции ходят через бэкенд API.
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  createEquipment as apiCreateEquipment,
  deleteEquipment as apiDeleteEquipment,
  getCategories as apiGetCategories,
  getEquipment as apiGetEquipment,
  updateEquipment as apiUpdateEquipment,
} from '../../services/equipmentService';

// Асинхронные thunks для запросов к бэкенду.
export const fetchEquipment = createAsyncThunk(
  'equipment/fetchEquipment',
  async (_, { rejectWithValue }) => {
    try {
      return await apiGetEquipment();
    } catch (error) {
      return rejectWithValue(error.message || 'Ошибка загрузки оборудования.');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'equipment/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      return await apiGetCategories();
    } catch (error) {
      return rejectWithValue(error.message || 'Ошибка загрузки категорий.');
    }
  }
);

export const addEquipment = createAsyncThunk(
  'equipment/addEquipment',
  async (item, { rejectWithValue }) => {
    try {
      return await apiCreateEquipment(item);
    } catch (error) {
      return rejectWithValue(error.message || 'Ошибка создания оборудования.');
    }
  }
);

export const editEquipment = createAsyncThunk(
  'equipment/editEquipment',
  async ({ id, item }, { rejectWithValue }) => {
    try {
      return await apiUpdateEquipment(id, item);
    } catch (error) {
      return rejectWithValue(error.message || 'Ошибка обновления оборудования.');
    }
  }
);

export const removeEquipment = createAsyncThunk(
  'equipment/removeEquipment',
  async (id, { rejectWithValue }) => {
    try {
      await apiDeleteEquipment(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Ошибка удаления оборудования.');
    }
  }
);

const initialState = {
  equipment: [],
  categories: [],
  loading: false,
  saving: false,
  error: null,
};

const equipmentSlice = createSlice({
  name: 'equipment',
  initialState,
  reducers: {
    clearEquipmentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchEquipment
      .addCase(fetchEquipment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEquipment.fulfilled, (state, action) => {
        state.loading = false;
        state.equipment = action.payload;
      })
      .addCase(fetchEquipment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Ошибка загрузки оборудования.';
      })
      // fetchCategories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Ошибка загрузки категорий.';
      })
      // addEquipment
      .addCase(addEquipment.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(addEquipment.fulfilled, (state, action) => {
        state.saving = false;
        state.equipment.push(action.payload);
      })
      .addCase(addEquipment.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Ошибка создания оборудования.';
      })
      // editEquipment
      .addCase(editEquipment.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(editEquipment.fulfilled, (state, action) => {
        state.saving = false;
        state.equipment = state.equipment.map((item) =>
          item.id === action.payload.id ? action.payload : item
        );
      })
      .addCase(editEquipment.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Ошибка обновления оборудования.';
      })
      // removeEquipment
      .addCase(removeEquipment.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(removeEquipment.fulfilled, (state, action) => {
        state.saving = false;
        state.equipment = state.equipment.filter((item) => item.id !== action.payload);
      })
      .addCase(removeEquipment.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Ошибка удаления оборудования.';
      });
  },
});

export const { clearEquipmentError } = equipmentSlice.actions;
export default equipmentSlice.reducer;
