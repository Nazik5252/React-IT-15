import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import EquipmentCard from '../components/EquipmentCard';
import EquipmentModal from '../components/EquipmentModal';
import EquipmentTable from '../components/EquipmentTable';
import LoadingSpinner from '../components/LoadingSpinner';
import ValidationDialog from '../components/ValidationDialog';
import {
  DEFAULT_VALIDATION_RULES,
  loadValidationRules,
} from '../services/validationService';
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

// Страница просмотра оборудования: два представления (таблица и карточки).
// Добавление и изменение выполняются через модальное окно с валидацией (HTML5 + Formik).
function EquipmentPage({ user, onLogout }) {
  const dispatch = useDispatch();

  // Состояние из Redux стейта через мемоизированные селекторы.
  const equipment = useSelector(selectAllEquipment);
  const categories = useSelector(selectCategories);
  const loading = useSelector(selectEquipmentLoading);
  const saving = useSelector(selectEquipmentSaving);
  const error = useSelector(selectEquipmentError);
  const isAdmin = user?.isAdmin ?? false;

  const [view, setView] = useState('table');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Правила валидации, загружаемые из сервиса при открытии страницы.
  const [validationRules, setValidationRules] = useState(DEFAULT_VALIDATION_RULES);
  const [rulesSource, setRulesSource] = useState('default');

  // Диалоговое окно для отображения ошибок валидации и ошибок сохранения.
  const [dialog, setDialog] = useState({
    open: false,
    title: 'Проверьте введённые данные',
    errors: [],
  });

  // Загружаем оборудование, категории и константы валидации при монтировании страницы.
  useEffect(() => {
    dispatch(fetchEquipment());
    dispatch(fetchCategories());

    let cancelled = false;
    loadValidationRules().then(({ rules, source }) => {
      if (!cancelled) {
        setValidationRules(rules);
        setRulesSource(source);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // Очищаем ошибку при размонтировании.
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

  const handleValidationError = (errors) => {
    showErrorDialog('Обнаружены ошибки в форме', errors);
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
      if (editingItem?.id === id) {
        handleCloseModal();
      }
    } catch (deleteError) {
      const message =
        typeof deleteError === 'string'
          ? deleteError
          : deleteError?.message || 'Ошибка удаления оборудования.';
      showErrorDialog('Ошибка удаления', [{ message }]);
    }
  };

  // ---------- Массовое удаление ----------
  const handleDeleteMultiple = async (ids) => {
    if (!isAdmin) {
      showErrorDialog('Недостаточно прав', [
        { message: 'Удалять оборудование может только администратор.' },
      ]);
      return;
    }

    try {
      await Promise.all(ids.map((id) => dispatch(removeEquipment(id)).unwrap()));
      if (editingItem && ids.includes(editingItem.id)) {
        handleCloseModal();
      }
    } catch (deleteError) {
      console.error('Ошибка массового удаления:', deleteError);
      const message =
        typeof deleteError === 'string'
          ? deleteError
          : deleteError?.message || 'Не удалось удалить выбранные записи.';
      showErrorDialog('Ошибка удаления', [{ message }]);
    }
  };

  return (
    <div className="equipment-page">
      <header className="app-header">
        <div>
          <h1>Прокат оборудования</h1>
          <p className="app-user">
            Вы вошли как <strong>{user.name}</strong>
            {user.role ? ` (${user.role})` : ''}
          </p>
        </div>

        <button type="button" className="btn-logout" onClick={onLogout}>
          Выйти
        </button>
      </header>

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <div className="toolbar">
        <div className="view-switcher">
          <span>Вид отображения:</span>
          <button
            type="button"
            className={view === 'table' ? 'view-btn view-btn--active' : 'view-btn'}
            onClick={() => setView('table')}
          >
            Таблица
          </button>
          <button
            type="button"
            className={view === 'cards' ? 'view-btn view-btn--active' : 'view-btn'}
            onClick={() => setView('cards')}
          >
            Карточки
          </button>
        </div>

        <button type="button" className="btn-primary" onClick={handleOpenAddModal}>
          + Добавить оборудование
        </button>
      </div>

      {loading ? (
        <LoadingSpinner message="Загрузка данных…" />
      ) : equipment.length === 0 ? (
        <p className="empty-state">
          Список пуст — нажмите кнопку «Добавить оборудование».
        </p>
      ) : view === 'table' ? (
        <EquipmentTable
          equipment={equipment}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDeleteMultiple={handleDeleteMultiple}
        />
      ) : (
        <div className="equipment-cards">
          {equipment.map((item) => (
            <EquipmentCard
              key={item.id}
              item={item}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <EquipmentModal
        open={isModalOpen}
        initialItem={editingItem}
        categories={categories}
        existingEquipment={equipment}
        rules={validationRules}
        rulesSource={rulesSource}
        isSaving={saving}
        isAdmin={isAdmin}
        onSubmit={handleSaveEquipment}
        onValidationError={handleValidationError}
        onClose={handleCloseModal}
      />

      <ValidationDialog
        open={dialog.open}
        title={dialog.title}
        errors={dialog.errors}
        onClose={closeErrorDialog}
      />
    </div>
  );
}

export default EquipmentPage;
