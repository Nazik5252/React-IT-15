import { Button, List, Modal, Space, Typography } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

// Диалоговое окно вывода ошибок валидации или сохранения (Ant Design Modal + List).
function ValidationDialog({
  open,
  title = 'Проверьте введённые данные',
  errors = [],
  onClose,
}) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      centered
      zIndex={1200}
      title={
        <Space>
          <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
          <span>{title}</span>
        </Space>
      }
      footer={[
        <Button key="ok" type="primary" onClick={onClose}>
          Понятно
        </Button>,
      ]}
    >
      {errors.length === 1 && !errors[0].label ? (
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          {errors[0].message}
        </Typography.Paragraph>
      ) : (
        <List
          size="small"
          dataSource={errors}
          renderItem={(err) => (
            <List.Item>
              <Typography.Text>
                {err.label ? <strong>{err.label}: </strong> : null}
                {err.message}
              </Typography.Text>
            </List.Item>
          )}
        />
      )}
    </Modal>
  );
}

export default ValidationDialog;
