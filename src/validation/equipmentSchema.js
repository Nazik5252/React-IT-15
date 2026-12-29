// Схема валидации оборудования на библиотеке Yup для Formik.
import * as Yup from 'yup';

export const SERIAL_PREFIXES = ['SN-', 'EQ-', 'TL-'];
export const SERIAL_PATTERN = `(${SERIAL_PREFIXES.join('|')})[A-Z0-9-]+`;
export const DESCRIPTION_REQUIRED_OVER_PRICE = 5000;

const FORBIDDEN_WORDS = ['тест', 'test', 'демо', 'demo'];
const HAS_LETTER_REGEX = /[a-zA-Zа-яА-ЯёЁ]/;
const SERIAL_REGEX = new RegExp(`^${SERIAL_PATTERN}$`);

export const EQUIPMENT_FIELD_LABELS = {
  name: 'Название',
  serialNumber: 'Серийный номер',
  categoryId: 'Категория',
  pricePerDay: 'Цена за сутки',
  description: 'Описание',
};

export function createEquipmentSchema(
  categories = [],
  existingEquipment = [],
  editId = null
) {
  return Yup.object({
    name: Yup.string()
      .trim()
      .required('Введите название оборудования.')
      .min(3, 'Название должно содержать не менее 3 символов.')
      .max(100, 'Название должно содержать не более 100 символов.')
      .matches(HAS_LETTER_REGEX, 'Название должно содержать хотя бы одну букву.')
      .test('no-forbidden-words', (value, ctx) => {
        if (!value) return true;
        const lower = value.toLowerCase();
        const found = FORBIDDEN_WORDS.find((word) => lower.includes(word));
        if (found) {
          return ctx.createError({
            message: `Название не должно содержать запрещённое слово «${found}».`,
          });
        }
        return true;
      }),

    serialNumber: Yup.string()
      .trim()
      .required('Введите серийный номер.')
      .min(5, 'Серийный номер должен содержать не менее 5 символов.')
      .max(30, 'Серийный номер должен содержать не более 30 символов.')
      .matches(
        SERIAL_REGEX,
        `Серийный номер должен начинаться с ${SERIAL_PREFIXES.join(', ')} и содержать только заглавные латинские буквы, цифры и дефисы.`
      )
      .test('unique-serial', (value, ctx) => {
        if (!value) return true;
        const duplicate = existingEquipment.find(
          (item) =>
            item.id !== editId &&
            String(item.serialNumber ?? '').trim().toLowerCase() ===
              value.toLowerCase()
        );
        if (duplicate) {
          return ctx.createError({
            message: `Серийный номер «${value}» уже используется (${duplicate.name}).`,
          });
        }
        return true;
      }),

    categoryId: Yup.string()
      .trim()
      .required('Выберите категорию.')
      .test('valid-category', 'Выбрана несуществующая категория.', (value) => {
        if (!value || categories.length === 0) return true;
        return categories.some((category) => String(category.id) === value);
      }),

    pricePerDay: Yup.number()
      .transform((value, originalValue) =>
        String(originalValue).trim() === '' ? undefined : value
      )
      .typeError('Цена должна быть числом.')
      .required('Укажите цену за сутки.')
      .min(50, 'Цена должна быть от 50 до 50 000 ₽.')
      .max(50000, 'Цена должна быть от 50 до 50 000 ₽.'),

    description: Yup.string()
      .trim()
      .max(500, 'Описание должно содержать не более 500 символов.')
      .when('pricePerDay', {
        is: (price) => Number(price) > DESCRIPTION_REQUIRED_OVER_PRICE,
        then: (schema) =>
          schema
            .required(
              `Для оборудования дороже ${DESCRIPTION_REQUIRED_OVER_PRICE} ₽/сутки необходимо указать описание (минимум 10 символов).`
            )
            .min(10, 'Описание должно содержать не менее 10 символов.'),
      }),
  });
}

export function formatErrorsForDialog(errors) {
  return Object.entries(errors).map(([field, message]) => ({
    field,
    label: EQUIPMENT_FIELD_LABELS[field] ?? field,
    message,
  }));
}
