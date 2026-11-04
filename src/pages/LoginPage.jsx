import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { demoAccounts } from '../services/authService';
import { loginUser } from '../store/slices/authSlice';
import {
  selectAuthError,
  selectAuthLoading,
  selectIsAuthenticated,
  selectUser,
} from '../store/selectors';
import LoadingSpinner from '../components/LoadingSpinner';

// Страница входа. При успешной авторизации диспатчит thunk loginUser из authSlice.
function LoginPage({ onLogin }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [credentials, setCredentials] = useState({ login: '', password: '' });
  const [error, setError] = useState('');

  const loading = useSelector(selectAuthLoading);
  const authError = useSelector(selectAuthError);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);

  const handleChange = (field) => (event) => {
    setCredentials((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!credentials.login.trim() || !credentials.password) {
      setError('Введите логин и пароль.');
      return;
    }

    setError('');
    dispatch(loginUser({ login: credentials.login, password: credentials.password }));
  };

  // Когда thunk завершится успешно, вызываем onLogin и перенаправляем.
  const loginDone = useRef(false);

  useEffect(() => {
    if (!loading && isAuthenticated && user && !loginDone.current) {
      onLogin(user);
      const redirectTo = location.state?.from ?? '/equipment';
      navigate(redirectTo, { replace: true });
      loginDone.current = true;
    }
  }, [loading, isAuthenticated, user, dispatch, onLogin, navigate, location]);

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Вход</h1>
        <p className="login-subtitle">Прокат оборудования</p>

        <div className="form-field">
          <label htmlFor="login">Логин</label>
          <input
            id="login"
            type="text"
            value={credentials.login}
            onChange={handleChange('login')}
            placeholder="admin"
            autoComplete="username"
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            value={credentials.password}
            onChange={handleChange('password')}
            placeholder="••••••"
            autoComplete="current-password"
          />
        </div>

        {(error || authError) && (
          <p className="login-error" role="alert">
            {error || authError}
          </p>
        )}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Вход…' : 'Войти'}
        </button>

        {loading && <LoadingSpinner message="Вход…" style={{ margin: '16px auto' }} />}

        <div className="login-hint">
          <p>Демо-аккаунты:</p>
          <ul>
            {demoAccounts.map((account) => (
              <li key={account.login}>
                <code>{account.login}</code> / <code>{account.password}</code>
              </li>
            ))}
          </ul>
        </div>
      </form>
    </div>
  );
}

export default LoginPage;
