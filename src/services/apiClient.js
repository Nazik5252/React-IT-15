// Базовый адрес API. По умолчанию запросы идут через прокси Vite (см. vite.config.js).
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ?? '';

// JWT-токен текущего пользователя (устанавливается после входа).
let token = null;

export function setToken(value) {
  token = value;
}

// Общий экземпляр Axios с таймаутом и перехватчиком токена авторизации.
export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use((config) => {
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Универсальный запрос к бэкенду equipment-rental через Axios.
// Бросает Error с полями status и message.
export async function request(path, { method = 'GET', body } = {}) {
  try {
    const response = await apiClient.request({
      url: path,
      method,
      data: body,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    });

    // Успешный ответ без тела (например, DELETE).
    if (response.status === 204) {
      return null;
    }

    return response.data ?? null;
  } catch (err) {
    // Сеть недоступна или таймаут: бэкенд не запущен или неверный адрес.
    if (!err.response) {
      const error = new Error(
        'Не удалось подключиться к серверу. Проверьте, что бэкенд equipment-rental запущен.'
      );
      error.status = 0;
      throw error;
    }

    const { status, data } = err.response;

    // Бэкенд недоступен: прокси Vite отдаёт пустой 5xx без тела в формате бэкенда.
    if (!data && status >= 500) {
      const error = new Error(
        'Внутренняя ошибка сервера. Попробуйте повторить действие позже или обратитесь к администратору.'
      );
      error.status = 0;
      throw error;
    }

    // Серверная ошибка (5xx): не показываем пользователю сырые подробности бэкенда.
    if (status >= 500) {
      const error = new Error(
        'Внутренняя ошибка сервера. Попробуйте повторить действие позже или обратитесь к администратору.'
      );
      error.status = status;
      throw error;
    }

    let message = data?.message || `Ошибка запроса (${status})`;

    // Ошибки валидации приходят в виде { errors: { поле: сообщение } }.
    if (data?.errors) {
      message = `${message}: ${Object.values(data.errors).join('; ')}`;
    }

    const error = new Error(message);
    error.status = status;
    throw error;
  }
}
