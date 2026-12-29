import { useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  Dropdown,
  Flex,
  Input,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  SearchOutlined,
} from '@ant-design/icons';

const { Text } = Typography;

const DEFAULT_COLUMNS = ['id', 'name', 'category', 'pricePerDay', 'createdAt', 'actions'];

// Таблица оборудования на базе встроенных возможностей Ant Design Table.
function EquipmentTable({ equipment, onEdit, onDelete, onDeleteMultiple }) {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState(DEFAULT_COLUMNS);
  const [searchText, setSearchText] = useState('');

  const categoryFilters = useMemo(() => {
    const unique = [...new Set(equipment.map((item) => item.category).filter(Boolean))];
    return unique.map((name) => ({ text: name, value: name }));
  }, [equipment]);

  const filteredData = useMemo(() => {
    if (!searchText.trim()) return equipment;
    const query = searchText.toLowerCase();
    return equipment.filter(
      (item) =>
        String(item.name ?? '').toLowerCase().includes(query) ||
        String(item.category ?? '').toLowerCase().includes(query) ||
        String(item.serialNumber ?? '').toLowerCase().includes(query)
    );
  }, [equipment, searchText]);

  const toggleColumn = (key) => {
    setVisibleColumns((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== key);
      }
      return [...prev, key];
    });
  };

  const handleDeleteSelected = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Выберите хотя бы одну строку для удаления.');
      return;
    }
    onDeleteMultiple(selectedRowKeys);
    setSelectedRowKeys([]);
  };

  const allColumns = [
    {
      title: '№',
      dataIndex: 'id',
      key: 'id',
      width: 70,
      align: 'center',
      sorter: (a, b) => Number(a.id) - Number(b.id),
    },
    {
      title: 'Название',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      sorter: (a, b) => String(a.name).localeCompare(String(b.name), 'ru'),
    },
    {
      title: 'Категория',
      dataIndex: 'category',
      key: 'category',
      ellipsis: true,
      filters: categoryFilters,
      onFilter: (value, record) => record.category === value,
      render: (value) => <Tag color="blue">{value}</Tag>,
    },
    {
      title: 'Цена за сутки',
      dataIndex: 'pricePerDay',
      key: 'pricePerDay',
      width: 140,
      align: 'right',
      sorter: (a, b) => Number(a.pricePerDay) - Number(b.pricePerDay),
      render: (value) => `${value} ₽`,
    },
    {
      title: 'Дата добавления',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 155,
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      render: (value) => new Date(value).toLocaleDateString('ru-RU'),
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 200,
      fixed: 'right',
      align: 'center',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
          >
            Изменить
          </Button>
          <Button
            type="text"
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => onDelete(record.id)}
          >
            Удалить
          </Button>
        </Space>
      ),
    },
  ];

  const columns = allColumns.filter((col) => visibleColumns.includes(col.key));

  const columnMenuItems = allColumns.map((col) => ({
    key: col.key,
    label: (
      <Checkbox
        checked={visibleColumns.includes(col.key)}
        onChange={() => toggleColumn(col.key)}
      >
        {col.title}
      </Checkbox>
    ),
  }));

  const selectedTotalPrice = selectedRowKeys.reduce((sum, id) => {
    const item = equipment.find((i) => i.id === id);
    return sum + (item ? Number(item.pricePerDay) : 0);
  }, 0);

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" wrap gap={12}>
        <Input
          placeholder="Поиск по названию, категории или серийному номеру..."
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          allowClear
          style={{ maxWidth: 420 }}
        />

        <Space>
          {selectedRowKeys.length > 0 && (
            <Button
              danger
              type="primary"
              icon={<DeleteOutlined />}
              onClick={handleDeleteSelected}
            >
              Удалить выбранные ({selectedRowKeys.length} ·{' '}
              {selectedTotalPrice.toFixed(2)} ₽)
            </Button>
          )}
          <Dropdown menu={{ items: columnMenuItems }} trigger={['click']}>
            <Button icon={<EyeOutlined />}>Колонки</Button>
          </Dropdown>
        </Space>
      </Flex>

      <Table
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        size="middle"
        scroll={{ x: 'max-content' }}
        pagination={{
          defaultPageSize: 10,
          pageSizeOptions: ['5', '10', '20', '50'],
          showSizeChanger: true,
          showTotal: (total, range) =>
            `Записи ${range[0]}–${range[1]} из ${total}`,
        }}
        summary={(pageData) => {
          const totalPagePrice = pageData.reduce(
            (sum, item) => sum + Number(item.pricePerDay || 0),
            0
          );
          return (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={columns.length + 1}>
                <Text strong>
                  Записей на странице: {pageData.length} | Сумма на странице:{' '}
                  {totalPagePrice.toFixed(2)} ₽ | Всего записей:{' '}
                  {filteredData.length}
                </Text>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          );
        }}
        locale={{
          emptyText: 'Список пуст — нажмите кнопку «Добавить оборудование».',
        }}
      />
    </Space>
  );
}

export default EquipmentTable;
