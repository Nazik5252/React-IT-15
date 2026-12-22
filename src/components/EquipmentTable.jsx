import { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Typography,
  Divider,
  Checkbox,
  Dropdown,
  Menu,
  message,
} from 'antd';
import { DownOutlined, FilterOutlined, EyeOutlined } from '@ant-design/icons';

const { Text } = Typography;

// Представление данных в виде таблицы на базе Ant Design Table.
// Реализует: множественный выбор, сортировку (текст/число/дату), фильтрацию,
// пагинацию с настраиваемым количеством записей, выбор колонок и итоговую строку.
function EquipmentTable({ equipment, onEdit, onDelete, onDeleteMultiple }) {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleColumns, setVisibleColumns] = useState([
    'id',
    'name',
    'category',
    'pricePerDay',
    'createdAt',
    'actions',
  ]);
  const [filters, setFilters] = useState({
    name: '',
    category: '',
    minPrice: '',
    maxPrice: '',
  });
  const [sortConfig, setSortConfig] = useState({ field: null, order: null });

  // ---------- Фильтрация ----------
  const filteredData = useMemo(() => {
    return equipment.filter((item) => {
      const matchName = item.name
        .toLowerCase()
        .includes(filters.name.toLowerCase());
      const matchCategory = item.category
        .toLowerCase()
        .includes(filters.category.toLowerCase());
      const price = item.pricePerDay;
      const matchMin = filters.minPrice ? price >= Number(filters.minPrice) : true;
      const matchMax = filters.maxPrice ? price <= Number(filters.maxPrice) : true;
      return matchName && matchCategory && matchMin && matchMax;
    });
  }, [equipment, filters]);

  // ---------- Сортировка ----------
  const sortedData = useMemo(() => {
    if (!sortConfig.field) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortConfig.field];
      const bVal = b[sortConfig.field];
      let comparison = 0;
      if (sortConfig.field === 'pricePerDay' || sortConfig.field === 'id') {
        comparison = aVal - bVal;
      } else if (sortConfig.field === 'createdAt') {
        comparison = new Date(aVal) - new Date(bVal);
      } else {
        comparison = String(aVal).localeCompare(String(bVal));
      }
      return sortConfig.order === 'ascend' ? comparison : -comparison;
    });
  }, [filteredData, sortConfig]);

  // ---------- Пагинация ----------
  const total = sortedData.length;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pageData = sortedData.slice(startIndex, endIndex);

  // ---------- Итоговая строка ----------
  const totalPrice = sortedData.reduce((sum, item) => sum + item.pricePerDay, 0);

  // ---------- Обработчики ----------
  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };

  const handleSort = (field, order) => {
    setSortConfig({ field, order });
    setCurrentPage(1);
  };

  const handleFilterChange = (field) => (e) => {
    setFilters({ ...filters, [field]: e.target.value });
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters({ name: '', category: '', minPrice: '', maxPrice: '' });
    setCurrentPage(1);
  };

  const handlePageChange = (page) => setCurrentPage(page);
  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const toggleColumn = (columnKey) => {
    setVisibleColumns((prev) =>
      prev.includes(columnKey) ? prev.filter((c) => c !== columnKey) : [...prev, columnKey]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Выберите хотя бы одну строку для удаления.');
      return;
    }
    const confirmed = window.confirm(`Удалить выбранные ${selectedRowKeys.length} записей?`);
    if (confirmed && onDeleteMultiple) {
      onDeleteMultiple(selectedRowKeys);
    }
  };

  // ---------- Определение колонок ----------
  const allColumns = [
    {
      title: '№', dataIndex: 'id', key: 'id', width: 60,
      sorter: true, sortDirections: ['ascend', 'descend'], align: 'center',
    },
    {
      title: 'Название', dataIndex: 'name', key: 'name', ellipsis: true,
      sorter: true, sortDirections: ['ascend', 'descend'], filterIcon: <FilterOutlined />,
    },
    {
      title: 'Категория', dataIndex: 'category', key: 'category', ellipsis: true,
    },
    {
      title: 'Цена за сутки', dataIndex: 'pricePerDay', key: 'pricePerDay', width: 120,
      sorter: true, sortDirections: ['ascend', 'descend'], align: 'right',
      render: (value) => `${value} ₽`,
    },
    {
      title: 'Дата добавления', dataIndex: 'createdAt', key: 'createdAt', width: 160,
      sorter: true, sortDirections: ['ascend', 'descend'],
      render: (value) => new Date(value).toLocaleDateString('ru-RU'),
    },
    {
      title: 'Действия', key: 'actions', width: 160, fixed: 'right', align: 'center',
      render: (_, record) => (
        <Space size="small">
          <Button type="text" size="small" onClick={() => onEdit(record)}>Изменить</Button>
          <Button type="text" danger size="small" onClick={() => onDelete(record.id)}>Удалить</Button>
        </Space>
      ),
    },
  ];

  const columns = allColumns.filter((col) => visibleColumns.includes(col.key));

  const rowSelection = {
    selectedRowKeys, onChange: onSelectChange, hideDefaultSelections: false, fixed: 'left',
  };

  // ---------- Фильтры в шапке ----------
  const filterPanel = (
    <Space size="middle" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
      <Input placeholder="Поиск по названию..." value={filters.name} onChange={handleFilterChange('name')} allowClear />
      <Input placeholder="Категория..." value={filters.category} onChange={handleFilterChange('category')} allowClear />
      <Input placeholder="Цена от" type="number" value={filters.minPrice} onChange={handleFilterChange('minPrice')} allowClear />
      <Input placeholder="Цена до" type="number" value={filters.maxPrice} onChange={handleFilterChange('maxPrice')} allowClear />
      <Button onClick={handleClearFilters} size="small">Сбросить фильтры</Button>
    </Space>
  );

  // ---------- Выбор колонок ----------
  const columnMenu = (
    <Menu items={allColumns.map((col) => ({
      key: col.key,
      label: (
        <Checkbox checked={visibleColumns.includes(col.key)} onChange={() => toggleColumn(col.key)}>
          {col.title}
        </Checkbox>
      ),
    }))} />
  );

  const columnDropdown = (
    <Dropdown overlay={columnMenu}>
      <Button type="text" icon={<EyeOutlined />} title="Настройка колонок" />
    </Dropdown>
  );

  const totalSelectedPrice = selectedRowKeys.reduce((sum, id) => {
    const item = equipment.find((i) => i.id === id);
    return sum + (item ? item.pricePerDay : 0);
  }, 0);

  return (
    <div className="antd-equipment-table">
      {filterPanel}
      {columnDropdown}
      <Table
        rowSelection={rowSelection}
        columns={columns}
        dataSource={pageData}
        pagination={{
          total, pageSize, current: currentPage,
          onChange: handlePageChange, onPageSizeChange: handlePageSizeChange,
          pageSizeOptions: ['10', '20', '50', '100'], showSizeChanger: true,
          showTotal: (range) => `Записи ${range[0]}–${range[1]} из ${total}`,
        }}
        onChange={(pagination, tableFilters, sorter) => {
          if (sorter.field && sorter.order) {
            handleSort(sorter.field, sorter.order);
          }
        }}
        scroll={{ x: 'max-content' }} size="middle" rowKey="id"
        locale={{ emptyText: 'Список пуст — нажмите кнопку «Добавить оборудование».' }}
      />
      <Divider style={{ margin: '16px 0' }} />
      <Space size="middle" style={{ justifyContent: 'flex-end' }}>
        <Text type="text" style={{ fontWeight: 'bold' }}>
          Итого записей: {total} &nbsp;|&nbsp; Общая сумма цен: {totalPrice.toFixed(2)} ₽
        </Text>
        {selectedRowKeys.length > 0 && (
          <Space size="middle">
            <Text type="text">
              Выбрано: {selectedRowKeys.length} &nbsp;|&nbsp; на сумму {totalSelectedPrice.toFixed(2)} ₽
            </Text>
            <Button type="danger" onClick={handleDeleteSelected} icon={<DownOutlined />}>
              Удалить выбранные
            </Button>
          </Space>
        )}
      </Space>
    </div>
  );
}

export default EquipmentTable;
