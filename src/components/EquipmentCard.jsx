import { Button, Card, Space, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';

// Карточка оборудования на базе Ant Design Card.
function EquipmentCard({ item, onEdit, onDelete }) {
  return (
    <Card
      size="small"
      title={
        <Space size={8}>
          <Typography.Text type="secondary">#{item.id}</Typography.Text>
          <span>{item.name}</span>
        </Space>
      }
      extra={<Tag color="blue">{item.category}</Tag>}
      actions={[
        <Button
          key="edit"
          type="text"
          icon={<EditOutlined />}
          onClick={() => onEdit(item)}
        >
          Изменить
        </Button>,
        <Button
          key="delete"
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => onDelete(item.id)}
        >
          Удалить
        </Button>,
      ]}
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      styles={{ body: { flex: 1 } }}
    >
      <Typography.Title level={4} style={{ margin: 0 }}>
        {item.pricePerDay} ₽{' '}
        <Typography.Text type="secondary" style={{ fontSize: 14, fontWeight: 400 }}>
          / сутки
        </Typography.Text>
      </Typography.Title>
      {item.description && (
        <Typography.Paragraph
          type="secondary"
          ellipsis={{ rows: 2 }}
          style={{ marginTop: 8, marginBottom: 0 }}
        >
          {item.description}
        </Typography.Paragraph>
      )}
    </Card>
  );
}

export default EquipmentCard;
