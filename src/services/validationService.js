// Сервис загрузки константных правил валидации.
// По умолчанию запрашивает /validation-rules.json (можно переопределить через VITE_VALIDATION_RULES_URL).
// При недоступности сервиса используются резервные константы DEFAULT_VALIDATION_RULES.

export const DEFAULT_VALIDATION_RULES = {
  nameMinLength: 3,
  nameMaxLength: 100,
  forbiddenWords: ['тест', 'test', 'демо', 'demo'],
  serialPrefixes: ['SN-', 'EQ-', 'TL-'],
  serialMinLength: 5,
  serialMaxLength: 30,
  priceMin: 50,
  priceMax: 50000,
  descriptionMaxLength: 500,
  descriptionRequiredOverPrice: 5000,
  descriptionMinLengthWhenRequired: 10,
};

const VALIDATION_RULES_URL =
  import.meta.env.VITE_VALIDATION_RULES_URL ?? '/validation-rules.json';

function normalizeRules(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_VALIDATION_RULES };
  }

  const pickNumber = (value, fallback) =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;

  const pickStringArray = (value, fallback) =>
    Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string' && item.trim())
      ? value.map((item) => item.trim())
      : fallback;

  return {
    nameMinLength: pickNumber(raw.nameMinLength, DEFAULT_VALIDATION_RULES.nameMinLength),
    nameMaxLength: pickNumber(raw.nameMaxLength, DEFAULT_VALIDATION_RULES.nameMaxLength),
    forbiddenWords: pickStringArray(raw.forbiddenWords, DEFAULT_VALIDATION_RULES.forbiddenWords),
    serialPrefixes: pickStringArray(raw.serialPrefixes, DEFAULT_VALIDATION_RULES.serialPrefixes),
    serialMinLength: pickNumber(raw.serialMinLength, DEFAULT_VALIDATION_RULES.serialMinLength),
    serialMaxLength: pickNumber(raw.serialMaxLength, DEFAULT_VALIDATION_RULES.serialMaxLength),
    priceMin: pickNumber(raw.priceMin, DEFAULT_VALIDATION_RULES.priceMin),
    priceMax: pickNumber(raw.priceMax, DEFAULT_VALIDATION_RULES.priceMax),
    descriptionMaxLength: pickNumber(
      raw.descriptionMaxLength,
      DEFAULT_VALIDATION_RULES.descriptionMaxLength
    ),
    descriptionRequiredOverPrice: pickNumber(
      raw.descriptionRequiredOverPrice,
      DEFAULT_VALIDATION_RULES.descriptionRequiredOverPrice
    ),
    descriptionMinLengthWhenRequired: pickNumber(
      raw.descriptionMinLengthWhenRequired,
      DEFAULT_VALIDATION_RULES.descriptionMinLengthWhenRequired
    ),
  };
}

export async function loadValidationRules() {
  try {
    const response = await fetch(VALIDATION_RULES_URL, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return {
      rules: normalizeRules(data),
      source: 'service',
    };
  } catch (error) {
    console.warn(
      'Не удалось загрузить правила валидации с сервиса, используются значения по умолчанию:',
      error
    );
    return {
      rules: { ...DEFAULT_VALIDATION_RULES },
      source: 'default',
    };
  }
}
