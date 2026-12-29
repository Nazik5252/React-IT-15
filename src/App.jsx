import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { Button, Layout, Result } from 'antd';
import EquipmentPage from './pages/EquipmentPage';
import LoginPage from './pages/LoginPage';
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

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <Result
      status="error"
      title="Произошла ошибка приложения"
      subTitle={error?.message ?? String(error)}
      extra={
        <Button type="primary" onClick={resetErrorBoundary}>
          Попробовать снова
        </Button>
      }
    />
  );
}

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <Layout className="app-layout">
      <Layout.Content className="app-content">
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <Routes>
            <Route
              path="/login"
              element={
                user ? (
                  <Navigate to="/equipment" replace />
                ) : (
                  <LoginPage onLogin={() => {}} />
                )
              }
            />

            <Route
              path="/equipment"
              element={
                <ProtectedRoute>
                  <EquipmentPage user={user} onLogout={handleLogout} />
                </ProtectedRoute>
              }
            />

            <Route
              path="*"
              element={<Navigate to={user ? '/equipment' : '/login'} replace />}
            />
          </Routes>
        </ErrorBoundary>
      </Layout.Content>
    </Layout>
  );
}

export default App;
