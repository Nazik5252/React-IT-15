// Базовый адрес API. По умолчанию запросы идут через прокси Vite (см. vite.config.js).
const API_URL = import.meta.env.VITE_API_URL ?? '';

// JWT-токен текущего пользователя (устанавливается после входа).
let token = null;

export function setToken(value) {
  token = value;
}

// Универсальный запрос к бэкенду equipment-rental. Бросает Error с полями status и message.
export async function request(path, { method = 'GET', body } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Сеть недоступна: бэкенд не запущен или неверный адрес.
    const error = new Error('Не удалось подключиться к серверу. Проверьте, что бэкенд equipment-rental запущен.');
    error.status = 0;
    throw error;
  }

  // Успешный ответ без тела (например, DELETE).
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  // Бэкенд недоступен: прокси Vite отдаёт пустой 5xx без тела в формате бэкенда.
  if (!response.ok && !data && response.status >= 500) {
    const error = new Error(
      'Внутренняя ошибка сервера. Попробуйте повторить действие позже или обратитесь к администратору.'
    );
    error.status = 0;
    throw error;
  }

  if (!response.ok) {
    // Серверная ошибка (5xx): никогда не показываем пользователю сырые подробности бэкенда
    // (стек вызовов, SQL-запросы и т.п.) — только общую дружелюбную фразу.
    if (response.status >= 500) {
      const error = new Error(
        'Внутренняя ошибка сервера. Попробуйте повторить действие позже или обратитесь к администратору.'
      );
      error.status = response.status;
      throw error;
    }

    let message = data?.message || `Ошибка запроса (${response.status})`;

    // Ошибки валидации приходят в виде { errors: { поле: сообщение } }.
    if (data?.errors) {
      message = `${message}: ${Object.values(data.errors).join('; ')}`;
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}



