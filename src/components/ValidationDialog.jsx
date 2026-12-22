import { Button, Modal } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

// Диалоговое окно для вывода сообщений о некорректно заполненных данных или ошибках сохранения.
function ValidationDialog({ open, title = 'Проверьте введённые данные', errors = [], onClose }) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      centered
      zIndex={1200}
      title={
        <span className="validation-dialog-title">
          <ExclamationCircleOutlined className="validation-dialog-icon" />
          {title}
        </span>
      }
      footer={[
        <Button key="ok" type="primary" onClick={onClose}>
          Понятно
        </Button>,
      ]}
    >
      {errors.length === 1 && !errors[0].label ? (
        <p className="validation-dialog-text">{errors[0].message}</p>
      ) : (
        <ul className="validation-dialog-list">
          {errors.map((err, index) => (
            <li key={`${err.field ?? 'error'}-${index}`}>
              {err.label ? <strong>{err.label}: </strong> : null}
              <span>{err.message}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export default ValidationDialog;
