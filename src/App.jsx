import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import EquipmentPage from './pages/EquipmentPage';
import LoginPage from './pages/LoginPage';
import ErrorBoundary from './components/ErrorBoundary';
import { logout } from './store/slices/authSlice';
import './App.css';

// Защищённый маршрут: без авторизованного пользователя отправляет на страницу входа.
function ProtectedRoute({ children }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

function App() {
  const dispatch = useDispatch();

  // Информация о пользователе берётся из Redux стейта (authSlice).
  const { user } = useSelector((state) => state.auth);

  // Стабильная ссылка на logout, т.к. функция используется в зависимостях useEffect страницы.
  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="app">
      <ErrorBoundary
        fallback={({ message }) => (
          <div className="error-boundary" role="alert">
            <h2>Произошла ошибка приложения</h2>
            <p>{message}</p>
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              Перезагрузить страницу
            </button>
          </div>
        )}
      >
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/equipment" replace /> : <LoginPage onLogin={() => {}} />}
          />

          <Route
            path="/equipment"
            element={
              <ProtectedRoute>
                <EquipmentPage user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/equipment" replace />} />
          <Route path="*" element={<Navigate to="/equipment" replace />} />
        </Routes>
      </ErrorBoundary>
    </div>
  );
}

export default App;
