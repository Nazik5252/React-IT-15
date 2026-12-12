import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import EquipmentCard from '../components/EquipmentCard';
import EquipmentForm from '../components/EquipmentForm';
import EquipmentTable from '../components/EquipmentTable';
import LoadingSpinner from '../components/LoadingSpinner';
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
// Данные загружаются с бэкенда через Redux слайсы; изменять данные может только администратор.
function EquipmentPage({ user, onLogout }) {
  const dispatch = useDispatch();

  // Состояние из Redux стейта через мемоизированные селекторы.
  const equipment = useSelector(selectAllEquipment);
  const categories = useSelector(selectCategories);
  const loading = useSelector(selectEquipmentLoading);
  const saving = useSelector(selectEquipmentSaving);
  const error = useSelector(selectEquipmentError);
  const isAdmin = user?.isAdmin ?? false;

  const emptyForm = {
    name: '',
    serialNumber: '',
    categoryId: '',
    pricePerDay: '',
    description: '',
  };

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState('table');

  // Загружаем оборудование и категории при монтировании страницы.
  useEffect(() => {
    dispatch(fetchEquipment());
    dispatch(fetchCategories());
  }, [dispatch]);

  // Очищаем ошибку при размонтировании.
  useEffect(() => {
    return () => dispatch(clearEquipmentError());
  }, [dispatch]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!isAdmin) {
      alert('Добавлять и изменять оборудование может только администратор.');
      return;
    }

    const item = {
      name: form.name.trim(),
      serialNumber: form.serialNumber.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      pricePerDay: Number(form.pricePerDay),
    };

    if (
      !item.name ||
      !item.serialNumber ||
      !item.categoryId ||
      !Number.isFinite(item.pricePerDay) ||
      item.pricePerDay <= 0
    ) {
      alert(
        'Заполните название, серийный номер, выберите категорию и укажите корректную цену за сутки (число больше 0).'
      );
      return;
    }

    if (editId !== null) {
      dispatch(editEquipment({ id: editId, item }));
    } else {
      dispatch(addEquipment(item));
    }
    setForm(emptyForm);
    setEditId(null);
  };

  const handleEdit = (item) => {
    setForm({
      name: item.name,
      serialNumber: item.serialNumber,
      categoryId: String(item.categoryId),
      pricePerDay: String(item.pricePerDay),
      description: item.description,
    });
    setEditId(item.id);
  };

  const handleDelete = async (id) => {
    if (!isAdmin) {
      // Удалять оборудование может только администратор.
    }

    try {
      // .unwrap() пробрасывает ошибку из rejectWithValue в catch
      await dispatch(removeEquipment(id)).unwrap();

      // Успешное удаление — показываем успех

      if (editId === id) {
        setForm(emptyForm);
        setEditId(null);
      }
    } catch (error) {
      // Обрабатываем ошибку от бэкенда
      // Сначала проверяем наличие упоминания о внешнем ключе (любой статус)
      if (error.message && error.message.includes('foreign key constraint')) {
        // Ошибка целостности базы данных — оборудование имеют активные аренды

      } else if (error.status === 400) {
        // Бэкенд вернул ошибку валидации (400 Bad Request)

      } else if (error.status === 0) {
        // Сетевая ошибка или бэкенд недоступен

      } else if (error.status && error.status >= 500) {
        // Ошибка сервера 5xx

      } else {
        // Остальные ошибки

      }
    }
  };

  // ---------- Массовое удаление ----------
  const handleDeleteMultiple = async (ids) => {
    if (!isAdmin) {
      alert('Удалять оборудование может только администратор.');
      return;
    }
    try {
      await Promise.all(ids.map((id) => dispatch(removeEquipment(id)).unwrap()));
      if (editId && ids.includes(editId)) {
        setForm(emptyForm);
        setEditId(null);
      }
    } catch (error) {
      console.error('Ошибка массового удаления:', error);
    }
  };

  const handleCancelEdit = () => {
    setForm(emptyForm);
    setEditId(null);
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

      <EquipmentForm
        form={form}
        editId={editId}
        categories={categories}
        isSaving={saving}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={handleCancelEdit}
      />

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

      {loading ? (
        <LoadingSpinner message="Загрузка данных…" />
      ) : equipment.length === 0 ? (
        <p className="empty-state">Список пуст — добавьте оборудование через форму выше.</p>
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
    </div>
  );
}

export default EquipmentPage;
