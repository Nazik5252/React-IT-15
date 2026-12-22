import { Modal } from 'antd';
import EquipmentForm from './EquipmentForm';

// Модальное окно для добавления и изменения оборудования.
function EquipmentModal({
  open,
  initialItem,
  categories,
  existingEquipment,
  rules,
  rulesSource,
  isSaving,
  isAdmin,
  onSubmit,
  onValidationError,
  onClose,
}) {
  const isEditing = initialItem !== null;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={isEditing ? 'Изменение оборудования' : 'Добавление оборудования'}
      footer={null}
      centered
      width={600}
      destroyOnHidden
    >
      <EquipmentForm
        initialItem={initialItem}
        categories={categories}
        existingEquipment={existingEquipment}
        rules={rules}
        rulesSource={rulesSource}
        isSaving={isSaving}
        isAdmin={isAdmin}
        onSubmit={onSubmit}
        onValidationError={onValidationError}
        onCancel={onClose}
      />
    </Modal>
  );
}

export default EquipmentModal;
