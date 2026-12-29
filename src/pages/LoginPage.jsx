import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Divider,
  Flex,
  Form,
  Input,
  Typography,
} from 'antd';
import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import { demoAccounts } from '../services/authService';
import { loginUser } from '../store/slices/authSlice';
import { useThemeMode } from '../context/ThemeContext';
import {
  selectAuthError,
  selectAuthLoading,
  selectIsAuthenticated,
  selectUser,
} from '../store/selectors';

// Страница входа (Ant Design Card + Form + Input + Button).
function LoginPage({ onLogin }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { mode, toggleMode } = useThemeMode();
  const isDark = mode === 'dark';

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

  const loginDone = useRef(false);

  useEffect(() => {
    if (!loading && isAuthenticated && user && !loginDone.current) {
      onLogin(user);
      const redirectTo = location.state?.from ?? '/equipment';
      navigate(redirectTo, { replace: true });
      loginDone.current = true;
    }
  }, [loading, isAuthenticated, user, onLogin, navigate, location]);

  return (
    <Flex
      vertical
      justify="center"
      align="center"
      style={{ minHeight: '80vh', position: 'relative' }}
    >
      <Button
        icon={isDark ? <SunOutlined /> : <MoonOutlined />}
        onClick={toggleMode}
        style={{ position: 'absolute', top: 0, right: 0 }}
      >
        {isDark ? 'Светлая' : 'Тёмная'}
      </Button>

      <Card style={{ width: '100%', maxWidth: 380 }}>
        <Typography.Title level={2} style={{ marginTop: 0, marginBottom: 4 }}>
          Вход
        </Typography.Title>
        <Typography.Paragraph type="secondary">
          Прокат оборудования
        </Typography.Paragraph>

        <form onSubmit={handleSubmit}>
          <Form layout="vertical" component="div">
            <Form.Item label="Логин" required>
              <Input
                value={credentials.login}
                onChange={handleChange('login')}
                placeholder="admin"
                autoComplete="username"
                required
              />
            </Form.Item>

            <Form.Item label="Пароль" required>
              <Input.Password
                value={credentials.password}
                onChange={handleChange('password')}
                placeholder="••••••"
                autoComplete="current-password"
                required
              />
            </Form.Item>

            {(error || authError) && (
              <Alert
                type="error"
                showIcon
                message={error || authError}
                style={{ marginBottom: 16 }}
              />
            )}

            <Button type="primary" htmlType="submit" block loading={loading}>
              {loading ? 'Вход…' : 'Войти'}
            </Button>
          </Form>
        </form>

        <Divider />

        <Typography.Text type="secondary">Демо-аккаунты:</Typography.Text>
        <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
          {demoAccounts.map((account) => (
            <li key={account.login}>
              <code>{account.login}</code> / <code>{account.password}</code>
            </li>
          ))}
        </ul>
      </Card>
    </Flex>
  );
}

export default LoginPage;
