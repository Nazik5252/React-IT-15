// Компонент спиннера загрузки. Показывается, пока приложение обменивается данными с бэкендом.
import './LoadingSpinner.css';

function LoadingSpinner({ message = 'Загрузка…' }) {
  return (
    <div className="loading-spinner">
      <div className="spinner"></div>
      <p className="spinner-message">{message}</p>
    </div>
  );
}

export default LoadingSpinner;
