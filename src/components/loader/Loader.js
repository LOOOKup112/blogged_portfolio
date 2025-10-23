import './loader.css'

export default function Loader({text}) {
  return (
      <div className="loader-container" aria-live="polite" aria-busy="true">
        <div className="spinner"></div>
        <p className="loader-text">{text}</p>
      </div>
  );
}