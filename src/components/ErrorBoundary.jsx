// Граница ошибок React: перехватывает непредвиденные ошибки при рендере
// любого дочернего компонента и показывает пользователю дружелюбную fallback-страницу,
// вместо того чтобы всё приложение blancs (белый экран).
import { useState } from 'react';

function ErrorBoundary({ children, fallback }) {
  const [hasError, setHasError] = useState(null);

  if (hasError) {
    if (typeof fallback === 'function') {
      return fallback(hasError);
    }
    return fallback || (
      <div className="error-boundary" role="alert">
        <h2>Произошла ошибка</h2>
        <p>{hasError.message ?? String(hasError)}</p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setHasError(null);
          }}
        >
          Повторить попытку
        </button>
      </div>
    );
  }

  return children;
}

export default ErrorBoundary;
