// Форма добавления и редактирования оборудования: Ant Design + Formik + Yup + HTML5.
import { useMemo } from 'react';
import { useFormik } from 'formik';
import { Alert, Button, Col, Flex, Form, Input, Row, Space } from 'antd';
import {
  createEquipmentSchema,
  DESCRIPTION_REQUIRED_OVER_PRICE,
  formatErrorsForDialog,
  SERIAL_PATTERN,
  SERIAL_PREFIXES,
} from '../validation/equipmentSchema';

const EMPTY_VALUES = {
  name: '',
  serialNumber: '',
  categoryId: '',
  pricePerDay: '',
  description: '',
};

function EquipmentForm({
  initialItem,
  categories,
  existingEquipment,
  isSaving,
  isAdmin,
  onSubmit,
  onValidationError,
  onCancel,
}) {
  const isEditing = initialItem !== null;

  const validationSchema = useMemo(
    () =>
      createEquipmentSchema(
        categories,
        existingEquipment,
        isEditing ? initialItem.id : null
      ),
    [categories, existingEquipment, isEditing, initialItem]
  );

  const formik = useFormik({
    initialValues: isEditing
      ? {
          name: initialItem.name ?? '',
          serialNumber: initialItem.serialNumber ?? '',
          categoryId: String(initialItem.categoryId ?? ''),
          pricePerDay: String(initialItem.pricePerDay ?? ''),
          description: initialItem.description ?? '',
        }
      : EMPTY_VALUES,
    enableReinitialize: true,
    validationSchema,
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

  const isDescriptionRequired =
    Number(formik.values.pricePerDay) > DESCRIPTION_REQUIRED_OVER_PRICE;

  const showError = (field) => Boolean(formik.touched[field] && formik.errors[field]);
  const errorText = (field) => (showError(field) ? formik.errors[field] : undefined);

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const errors = await formik.validateForm();
    formik.setTouched({
      name: true,
      serialNumber: true,
      categoryId: true,
      pricePerDay: true,
      description: true,
    });

    if (Object.keys(errors).length > 0) {
      onValidationError?.(formatErrorsForDialog(errors));
      return;
    }

    await formik.submitForm();
  };

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        {!isAdmin && (
          <Alert
            type="warning"
            showIcon
            message="Сохранять изменения может только администратор, но проверку полей можно протестировать."
          />
        )}

        <Form layout="vertical" component="div">
          <Form.Item
            label="Название"
            required
            validateStatus={showError('name') ? 'error' : ''}
            help={errorText('name')}
          >
            <Input
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Например: Перфоратор Makita"
              required
              minLength={3}
              maxLength={100}
            />
          </Form.Item>

          <Form.Item
            label="Серийный номер"
            required
            validateStatus={showError('serialNumber') ? 'error' : ''}
            help={errorText('serialNumber')}
          >
            <Input
              name="serialNumber"
              value={formik.values.serialNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="SN-001-BOSCH"
              required
              minLength={5}
              maxLength={30}
              pattern={SERIAL_PATTERN}
            />
          </Form.Item>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Категория"
                required
                validateStatus={showError('categoryId') ? 'error' : ''}
                help={errorText('categoryId')}
              >
                <select
                  name="categoryId"
                  className="ant-input"
                  style={{ width: '100%', height: 32 }}
                  value={formik.values.categoryId}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  required
                >
                  <option value="">Выберите категорию</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="Цена за сутки (₽)"
                required
                validateStatus={showError('pricePerDay') ? 'error' : ''}
                help={errorText('pricePerDay')}
              >
                <Input
                  name="pricePerDay"
                  type="number"
                  min={50}
                  max={50000}
                  step="0.01"
                  value={formik.values.pricePerDay}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="50–50000"
                  required
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Описание"
            required={isDescriptionRequired}
            validateStatus={showError('description') ? 'error' : ''}
            help={errorText('description')}
          >
            <Input.TextArea
              name="description"
              rows={3}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder={
                isDescriptionRequired
                  ? `Обязательно минимум 10 символов для цены выше ${DESCRIPTION_REQUIRED_OVER_PRICE} ₽`
                  : 'Краткое описание оборудования'
              }
              required={isDescriptionRequired}
              minLength={isDescriptionRequired ? 10 : undefined}
              maxLength={500}
            />
          </Form.Item>
        </Form>

        <Alert
          type="info"
          showIcon
          message={`Бизнес-правила: название 3–100 симв. (без слов тест/test/демо/demo); серийный номер начинается с ${SERIAL_PREFIXES.join(', ')} и уникален; цена 50–50 000 ₽; при цене выше ${DESCRIPTION_REQUIRED_OVER_PRICE} ₽ описание обязательно (от 10 симв.).`}
        />

        <Flex justify="flex-end" gap={8} style={{ paddingTop: 8 }}>
          <Button onClick={onCancel} disabled={isSaving}>
            Отмена
          </Button>
          <Button type="primary" htmlType="submit" loading={isSaving}>
            {isEditing ? 'Сохранить изменения' : 'Добавить оборудование'}
          </Button>
        </Flex>
      </Space>
    </form>
  );
}

export default EquipmentForm;
