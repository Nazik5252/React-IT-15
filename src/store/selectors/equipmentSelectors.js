// Селекторы оборудования с мемоизацией (createSelector из Redux Toolkit / Reselect).
// Позволяют избежать лишних пересчётов производных данных при рендере компонентов.
import { createSelector } from '@reduxjs/toolkit';

// Базовый селектор состояния equipment.
export const selectEquipmentState = (state) => state.equipment;

// Мемоизированные селекторы без аргументов.
export const selectAllEquipment = createSelector(
  [selectEquipmentState],
  (equipment) => equipment.equipment
);

export const selectCategories = createSelector(
  [selectEquipmentState],
  (equipment) => equipment.categories
);

export const selectEquipmentLoading = createSelector(
  [selectEquipmentState],
  (equipment) => equipment.loading
);

export const selectEquipmentSaving = createSelector(
  [selectEquipmentState],
  (equipment) => equipment.saving
);

export const selectEquipmentError = createSelector(
  [selectEquipmentState],
  (equipment) => equipment.error
);

// Мемоизированный селектор с аргументом (id оборудования).
export const selectEquipmentById = createSelector(
  [selectAllEquipment, (state, id) => id],
  (allEquipment, id) => allEquipment.find((item) => item.id === id)
);

// Мемоизированный селектор с аргументом (ID категории).
export const selectEquipmentByCategory = createSelector(
  [selectAllEquipment, (state, categoryId) => categoryId],
  (allEquipment, categoryId) => {
    if (!categoryId) {
      return allEquipment;
    }
    return allEquipment.filter((item) => item.categoryId === categoryId);
  }
);
