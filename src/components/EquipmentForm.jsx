import { useRef } from 'react';
import { useFormik } from 'formik';
import {
  buildSerialPattern,
  collectHtml5Errors,
  formatValidationErrors,
  validateEquipmentForm,
} from '../utils/equipmentValidator';

const EMPTY_VALUES = {
  name: '',
  serialNumber: '',
  categoryId: '',
  pricePerDay: '',
  description: '',
};

// Форма добавления и редактирования оборудования на базе Formik + HTML5-валидация.
function EquipmentForm({
  initialItem,
  categories,
  existingEquipment,
  rules,
  rulesSource,
  isSaving,
  isAdmin,
  onSubmit,
  onValidationError,
  onCancel,
}) {
  const formRef = useRef(null);
  const isEditing = initialItem !== null;

  const initialValues = isEditing
    ? {
        name: initialItem.name ?? '',
        serialNumber: initialItem.serialNumber ?? '',
        categoryId: String(initialItem.categoryId ?? ''),
        pricePerDay: String(initialItem.pricePerDay ?? ''),
        description: initialItem.description ?? '',
      }
    : EMPTY_VALUES;

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    validate: (values) =>
      validateEquipmentForm(values, {
        rules,
        categories,
        existingEquipment,
        editId: isEditing ? initialItem.id : null,
      }),
    onSubmit: async (values) => {
      await onSubmit({
        name: values.name.trim(),
        serialNumber: values.serialNumber.trim(),
        categoryId: values.categoryId,
        pricePerDay: Number(values.pricePerDay),
        description: values.description.trim(),
      });
    },
  });

  const priceNumber = Number(formik.values.pricePerDay);
  const isDescriptionRequired =
    formik.values.pricePerDay !== '' &&
    Number.isFinite(priceNumber) &&
    priceNumber > rules.descriptionRequiredOverPrice;

  const serialPattern = buildSerialPattern(rules.serialPrefixes);

  const showError = (field) => Boolean(formik.touched[field] && formik.errors[field]);
  const fieldClass = (field) => (showError(field) ? 'form-field form-field--error' : 'form-field');

  // При отправке формы запускаем одновременно проверку HTML5 Constraint Validation API
  // и валидацию Formik, подсвечиваем поля и открываем диалоговое окно со списком ошибок.
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    const touchedAll = {
      name: true,
      serialNumber: true,
      categoryId: true,
      pricePerDay: true,
      description: true,
    };

    const html5Errors = collectHtml5Errors(formRef.current, rules);
    const formikErrors = await formik.validateForm();
    const mergedErrors = { ...html5Errors, ...formikErrors };

    formik.setTouched(touchedAll, false);

    if (Object.keys(mergedErrors).length > 0) {
      formik.setErrors(mergedErrors);
      onValidationError?.(formatValidationErrors(mergedErrors));
      return;
    }

    await formik.submitForm();
  };

  return (
    <form
      ref={formRef}
      className="equipment-modal-form"
      onSubmit={handleFormSubmit}
      noValidate
    >
      {!isAdmin && (
        <p className="form-warning" role="note">
          Сохранять изменения может только администратор, но проверку полей можно протестировать.
        </p>
      )}

      <div className={fieldClass('name')}>
        <label htmlFor="eq-name">Название *</label>
        <input
          id="eq-name"
          name="name"
          type="text"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder="Например: Перфоратор Makita"
          required
          minLength={rules.nameMinLength}
          maxLength={rules.nameMaxLength}
          aria-invalid={showError('name')}
        />
        {showError('name') && <span className="form-field__error">{formik.errors.name}</span>}
      </div>

      <div className={fieldClass('serialNumber')}>
        <label htmlFor="eq-serialNumber">Серийный номер *</label>
        <input
          id="eq-serialNumber"
          name="serialNumber"
          type="text"
          value={formik.values.serialNumber}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={`${rules.serialPrefixes[0] ?? 'SN-'}001-BOSCH`}
          required
          minLength={rules.serialMinLength}
          maxLength={rules.serialMaxLength}
          pattern={serialPattern}
          title={`Формат: префикс (${rules.serialPrefixes.join(', ')}), далее заглавные латинские буквы, цифры и дефисы.`}
          aria-invalid={showError('serialNumber')}
        />
        {showError('serialNumber') && (
          <span className="form-field__error">{formik.errors.serialNumber}</span>
        )}
      </div>

      <div className="form-row-2">
        <div className={fieldClass('categoryId')}>
          <label htmlFor="eq-categoryId">Категория *</label>
          <select
            id="eq-categoryId"
            name="categoryId"
            value={formik.values.categoryId}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            required
            aria-invalid={showError('categoryId')}
          >
            <option value="">Выберите категорию</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {showError('categoryId') && (
            <span className="form-field__error">{formik.errors.categoryId}</span>
          )}
        </div>

        <div className={fieldClass('pricePerDay')}>
          <label htmlFor="eq-pricePerDay">Цена за сутки (₽) *</label>
          <input
            id="eq-pricePerDay"
            name="pricePerDay"
            type="number"
            min={rules.priceMin}
            max={rules.priceMax}
            step="0.01"
            value={formik.values.pricePerDay}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder={`От ${rules.priceMin} до ${rules.priceMax}`}
            required
            aria-invalid={showError('pricePerDay')}
          />
          {showError('pricePerDay') && (
            <span className="form-field__error">{formik.errors.pricePerDay}</span>
          )}
        </div>
      </div>

      <div className={fieldClass('description')}>
        <label htmlFor="eq-description">
          Описание {isDescriptionRequired ? '*' : '(необязательно)'}
        </label>
        <textarea
          id="eq-description"
          name="description"
          rows={3}
          value={formik.values.description}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={
            isDescriptionRequired
              ? `Обязательно минимум ${rules.descriptionMinLengthWhenRequired} символов для цены выше ${rules.descriptionRequiredOverPrice} ₽`
              : 'Краткое описание оборудования'
          }
          required={isDescriptionRequired}
          minLength={isDescriptionRequired ? rules.descriptionMinLengthWhenRequired : undefined}
          maxLength={rules.descriptionMaxLength}
          aria-invalid={showError('description')}
        />
        {showError('description') && (
          <span className="form-field__error">{formik.errors.description}</span>
        )}
      </div>

      <div className="form-rules-hint">
        <strong>
          Правила проверки ({rulesSource === 'service' ? 'загружены с сервиса' : 'по умолчанию'}):
        </strong>{' '}
        название {rules.nameMinLength}–{rules.nameMaxLength} симв. (без слов:{' '}
        {rules.forbiddenWords.join(', ')}); серийный номер начинается с{' '}
        {rules.serialPrefixes.join(', ')} и уникален; цена {rules.priceMin}–{rules.priceMax} ₽;
        при цене выше {rules.descriptionRequiredOverPrice} ₽ описание обязательно (от{' '}
        {rules.descriptionMinLengthWhenRequired} симв.).
      </div>

      <div className="modal-actions">
        <button type="button" className="btn-cancel" onClick={onCancel} disabled={isSaving}>
          Отмена
        </button>
        <button type="submit" className="btn-primary" disabled={isSaving}>
          {isSaving
            ? 'Сохранение…'
            : isEditing
              ? 'Сохранить изменения'
              : 'Добавить оборудование'}
        </button>
      </div>
    </form>
  );
}

export default EquipmentForm;
