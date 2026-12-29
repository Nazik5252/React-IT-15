import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  Button,
  Col,
  Divider,
  Empty,
  Flex,
  Row,
  Space,
  Spin,
  Typography,
} from 'antd';
import {
  AppstoreOutlined,
  LogoutOutlined,
  MoonOutlined,
  PlusOutlined,
  SunOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import EquipmentCard from '../components/EquipmentCard';
import EquipmentModal from '../components/EquipmentModal';
import EquipmentTable from '../components/EquipmentTable';
import ValidationDialog from '../components/ValidationDialog';
import { useThemeMode } from '../context/ThemeContext';
import {
  addEquipment,
  clearEquipmentError,
  editEquipment,
  fetchCategories,
  fetchEquipment,
  removeEquipment,
} from '../store/slices/equipmentSlice';
import {
  selectAllEquipment,
  selectCategories,
  selectEquipmentError,
  selectEquipmentLoading,
  selectEquipmentSaving,
} from '../store/selectors';

// Страница просмотра оборудования (полностью на Ant Design + Formik + Yup).
function EquipmentPage({ user, onLogout }) {
  const dispatch = useDispatch();
  const { mode, toggleMode } = useThemeMode();
  const isDark = mode === 'dark';

  const equipment = useSelector(selectAllEquipment);
  const categories = useSelector(selectCategories);
  const loading = useSelector(selectEquipmentLoading);
  const saving = useSelector(selectEquipmentSaving);
  const error = useSelector(selectEquipmentError);
  const isAdmin = user?.isAdmin ?? false;

  const [view, setView] = useState('table');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [dialog, setDialog] = useState({
    open: false,
    title: 'Проверьте введённые данные',
    errors: [],
  });

  useEffect(() => {
    dispatch(fetchEquipment());
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    return () => dispatch(clearEquipmentError());
  }, [dispatch]);

  const showErrorDialog = (title, errors) => {
    setDialog({ open: true, title, errors });
  };

  const closeErrorDialog = () => {
    setDialog((prev) => ({ ...prev, open: false }));
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSaveEquipment = async (item) => {
    if (!isAdmin) {
      showErrorDialog('Недостаточно прав', [
        { message: 'Добавлять и изменять оборудование может только администратор.' },
      ]);
      return;
    }

    try {
      if (editingItem !== null) {
        await dispatch(editEquipment({ id: editingItem.id, item })).unwrap();
      } else {
        await dispatch(addEquipment(item)).unwrap();
      }
      handleCloseModal();
    } catch (saveError) {
      const message =
        typeof saveError === 'string'
          ? saveError
          : saveError?.message || 'Не удалось сохранить оборудование.';
      showErrorDialog('Ошибка сохранения', [{ message }]);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) {
      showErrorDialog('Недостаточно прав', [
        { message: 'Удалять оборудование может только администратор.' },
      ]);
      return;
    }

    try {
      await dispatch(removeEquipment(id)).unwrap();
      if (editingItem?.id === id) handleCloseModal();
    } catch (deleteError) {
      const message =
        typeof deleteError === 'string'
          ? deleteError
          : deleteError?.message || 'Ошибка удаления оборудования.';
      showErrorDialog('Ошибка удаления', [{ message }]);
    }
  };

  const handleDeleteMultiple = async (ids) => {
    if (!isAdmin) {
      showErrorDialog('Недостаточно прав', [
        { message: 'Удалять оборудование может только администратор.' },
      ]);
      return;
    }

    try {
      await Promise.all(ids.map((id) => dispatch(removeEquipment(id)).unwrap()));
      if (editingItem && ids.includes(editingItem.id)) handleCloseModal();
    } catch (deleteError) {
      const message =
        typeof deleteError === 'string'
          ? deleteError
          : deleteError?.message || 'Не удалось удалить выбранные записи.';
      showErrorDialog('Ошибка удаления', [{ message }]);
    }
  };

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" wrap gap={12}>
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            Прокат оборудования
          </Typography.Title>
          <Typography.Text type="secondary">
            Вы вошли как <strong>{user.name}</strong>
            {user.role ? ` (${user.role})` : ''}
          </Typography.Text>
        </div>

        <Space>
          <Button
            icon={isDark ? <SunOutlined /> : <MoonOutlined />}
            onClick={toggleMode}
          >
            {isDark ? 'Светлая' : 'Тёмная'}
          </Button>
          <Button icon={<LogoutOutlined />} onClick={onLogout}>
            Выйти
          </Button>
        </Space>
      </Flex>

      <Divider style={{ margin: 0 }} />

      {error && <Alert type="error" showIcon message={error} />}

      <Flex justify="space-between" align="center" wrap gap={12}>
        <Space wrap>
          <Typography.Text type="secondary">Вид отображения:</Typography.Text>
          <Button
            type={view === 'table' ? 'primary' : 'default'}
            icon={<UnorderedListOutlined />}
            onClick={() => setView('table')}
          >
            Таблица
          </Button>
          <Button
            type={view === 'cards' ? 'primary' : 'default'}
            icon={<AppstoreOutlined />}
            onClick={() => setView('cards')}
          >
            Карточки
          </Button>
        </Space>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenAddModal}
        >
          Добавить оборудование
        </Button>
      </Flex>

      {loading ? (
        <Flex justify="center" style={{ padding: '48px 0' }}>
          <Spin size="large" tip="Загрузка данных…" />
        </Flex>
      ) : equipment.length === 0 ? (
        <Empty description="Список пуст — нажмите кнопку «Добавить оборудование»." />
      ) : view === 'table' ? (
        <EquipmentTable
          equipment={equipment}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDeleteMultiple={handleDeleteMultiple}
        />
      ) : (
        <Row gutter={[16, 16]}>
          {equipment.map((item) => (
            <Col key={item.id} xs={24} sm={12} md={8}>
              <EquipmentCard
                item={item}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </Col>
          ))}
        </Row>
      )}

      <EquipmentModal
        open={isModalOpen}
        initialItem={editingItem}
        categories={categories}
        existingEquipment={equipment}
        isSaving={saving}
        isAdmin={isAdmin}
        onSubmit={handleSaveEquipment}
        onValidationError={(errors) =>
          showErrorDialog('Обнаружены ошибки в форме', errors)
        }
        onClose={handleCloseModal}
      />

      <ValidationDialog
        open={dialog.open}
        title={dialog.title}
        errors={dialog.errors}
        onClose={closeErrorDialog}
      />
    </Space>
  );
}

export default EquipmentPage;
