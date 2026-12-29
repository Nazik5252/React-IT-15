// Валидатор формы оборудования: объединяет проверку HTML5 Constraint Validation API
// и бизнес-правила для Formik с использованием констант, загруженных из сервиса.

import { DEFAULT_VALIDATION_RULES } from '../services/validationService';

export const FIELD_LABELS = {
  name: 'Название',
  serialNumber: 'Серийный номер',
  categoryId: 'Категория',
  pricePerDay: 'Цена за сутки',
  description: 'Описание',
};

const HAS_LETTER_REGEX = /[a-zA-Zа-яА-ЯёЁ]/;
const SERIAL_BODY_REGEX = /^[A-Z0-9-]+$/;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Динамически строим HTML5 pattern для поля серийного номера на основе префиксов из сервиса.
export function buildSerialPattern(prefixes = DEFAULT_VALIDATION_RULES.serialPrefixes) {
  const joined = prefixes.map(escapeRegex).join('|');
  return `(${joined})[A-Z0-9-]+`;
}

// Проверка полей формы средствами HTML5 Constraint Validation API (validity / checkValidity).
export function collectHtml5Errors(formElement, rules = DEFAULT_VALIDATION_RULES) {
  const errors = {};
  if (!formElement) {
    return errors;
  }

  const fields = ['name', 'serialNumber', 'categoryId', 'pricePerDay', 'description'];

  for (const fieldName of fields) {
    const element = formElement.elements.namedItem(fieldName);
    if (!element || typeof element.checkValidity !== 'function') {
      continue;
    }

    if (element.checkValidity()) {
      continue;
    }

    const { validity } = element;

    if (validity.badInput) {
      errors[fieldName] = 'Введите корректное числовое значение.';
    } else if (validity.valueMissing) {
      errors[fieldName] =
        fieldName === 'categoryId'
          ? 'Выберите категорию из списка.'
          : `Поле «${FIELD_LABELS[fieldName]}» обязательно для заполнения.`;
    } else if (validity.tooShort) {
      errors[fieldName] = `Минимальная длина поля — ${element.minLength} симв.`;
    } else if (validity.tooLong) {
      errors[fieldName] = `Максимальная длина поля — ${element.maxLength} симв.`;
    } else if (validity.patternMismatch && fieldName === 'serialNumber') {
      errors[fieldName] = `Серийный номер должен начинаться с ${rules.serialPrefixes.join(', ')} и содержать только заглавные латинские буквы, цифры и дефисы.`;
    } else if (validity.rangeUnderflow) {
      errors[fieldName] = `Значение не должно быть меньше ${rules.priceMin} ₽.`;
    } else if (validity.rangeOverflow) {
      errors[fieldName] = `Значение не должно превышать ${rules.priceMax} ₽.`;
    } else if (validity.stepMismatch) {
      errors[fieldName] = 'Указывайте цену с точностью до копеек (не более 2 знаков после запятой).';
    } else {
      errors[fieldName] = element.validationMessage || 'Некорректное значение поля.';
    }
  }

  return errors;
}

// Основная функция валидации для Formik (включает бизнес-правила).
export function validateEquipmentForm(
  values,
  { rules = DEFAULT_VALIDATION_RULES, categories = [], existingEquipment = [], editId = null } = {}
) {
  const errors = {};

  const name = String(values.name ?? '').trim();
  const serialNumber = String(values.serialNumber ?? '').trim();
  const categoryId = String(values.categoryId ?? '').trim();
  const rawPrice = String(values.pricePerDay ?? '').trim();
  const price = Number(rawPrice);
  const description = String(values.description ?? '').trim();

  // 1. Название
  if (!name) {
    errors.name = 'Введите название оборудования.';
  } else if (name.length < rules.nameMinLength) {
    errors.name = `Название должно содержать не менее ${rules.nameMinLength} символов.`;
  } else if (name.length > rules.nameMaxLength) {
    errors.name = `Название должно содержать не более ${rules.nameMaxLength} символов.`;
  } else if (!HAS_LETTER_REGEX.test(name)) {
    errors.name = 'Название должно содержать хотя бы одну букву.';
  } else {
    const lowerName = name.toLowerCase();
    const forbidden = rules.forbiddenWords.find((word) =>
      lowerName.includes(word.toLowerCase())
    );
    if (forbidden) {
      errors.name = `Бизнес-правило: название не должно содержать слово «${forbidden}».`;
    }
  }

  // 2. Серийный номер
  if (!serialNumber) {
    errors.serialNumber = 'Введите серийный номер.';
  } else if (serialNumber.length < rules.serialMinLength) {
    errors.serialNumber = `Серийный номер должен содержать не менее ${rules.serialMinLength} символов.`;
  } else if (serialNumber.length > rules.serialMaxLength) {
    errors.serialNumber = `Серийный номер должен содержать не более ${rules.serialMaxLength} символов.`;
  } else {
    const hasAllowedPrefix = rules.serialPrefixes.some((prefix) =>
      serialNumber.startsWith(prefix)
    );
    if (!hasAllowedPrefix || !SERIAL_BODY_REGEX.test(serialNumber)) {
      errors.serialNumber = `Бизнес-правило: серийный номер должен начинаться с ${rules.serialPrefixes.join(', ')} и содержать только заглавные латинские буквы, цифры и дефисы.`;
    } else {
      const duplicate = existingEquipment.find(
        (item) =>
          item.id !== editId &&
          String(item.serialNumber ?? '').trim().toLowerCase() === serialNumber.toLowerCase()
      );
      if (duplicate) {
        errors.serialNumber = `Бизнес-правило: серийный номер «${serialNumber}» уже используется (${duplicate.name}).`;
      }
    }
  }

  // 3. Категория
  if (!categoryId) {
    errors.categoryId = 'Выберите категорию.';
  } else if (
    categories.length > 0 &&
    !categories.some((category) => String(category.id) === categoryId)
  ) {
    errors.categoryId = 'Выбрана несуществующая категория.';
  }

  // 4. Цена за сутки
  if (!rawPrice) {
    errors.pricePerDay = 'Укажите цену за сутки.';
  } else if (!Number.isFinite(price)) {
    errors.pricePerDay = 'Цена должна быть корректным числом.';
  } else if (price < rules.priceMin || price > rules.priceMax) {
    errors.pricePerDay = `Бизнес-правило: цена должна быть в диапазоне от ${rules.priceMin} до ${rules.priceMax} ₽.`;
  }

  // 5. Описание (межполевое бизнес-правило: для дорогого оборудования описание обязательно)
  if (description.length > rules.descriptionMaxLength) {
    errors.description = `Описание должно содержать не более ${rules.descriptionMaxLength} символов.`;
  } else if (Number.isFinite(price) && price > rules.descriptionRequiredOverPrice) {
    if (!description) {
      errors.description = `Бизнес-правило: для оборудования дороже ${rules.descriptionRequiredOverPrice} ₽/сутки необходимо указать описание (минимум ${rules.descriptionMinLengthWhenRequired} симв.).`;
    } else if (description.length < rules.descriptionMinLengthWhenRequired) {
      errors.description = `Бизнес-правило: описание должно содержать не менее ${rules.descriptionMinLengthWhenRequired} символов для цены выше ${rules.descriptionRequiredOverPrice} ₽.`;
    }
  }

  return errors;
}

export function formatValidationErrors(errors) {
  return Object.entries(errors).map(([field, message]) => ({
    field,
    label: FIELD_LABELS[field] ?? field,
    message,
  }));
}
