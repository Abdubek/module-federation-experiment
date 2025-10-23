import './App.css';
import {BrowserRouter, Routes, Route, Link, useLocation, useNavigate} from 'react-router-dom';
import {lazy, Suspense, useEffect, useState} from "react";
import { useTranslation } from 'react-i18next';

const RemoteApp = lazy(() => import('remote/App'));

// Language Selector Component
function LanguageSelector() {
  const { t, i18n: i18nInstance } = useTranslation();
  
  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedLanguage = event.target.value;
    i18nInstance.changeLanguage(selectedLanguage);
    
    // Notify remote app about language change
    window.postMessage({
      type: 'LANGUAGE_CHANGE',
      language: selectedLanguage
    }, '*');
    
    console.log("[host] sent LANGUAGE_CHANGE:", selectedLanguage);
  };

  return (
    <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
      <label htmlFor="language-select" style={{ fontWeight: 'bold' }}>
        {t('Language')}:
      </label>
      <select
        id="language-select"
        value={i18nInstance.language}
        onChange={handleLanguageChange}
        style={{
          padding: '8px 12px',
          borderRadius: '4px',
          border: '1px solid #ccc',
          backgroundColor: 'white',
          fontSize: '14px',
          cursor: 'pointer'
        }}
      >
        <option value="en">{t('English')}</option>
        <option value="fr">{t('French')}</option>
      </select>
    </div>
  );
}

function RemoteAppWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const handleMessage = (event: any) => {
      if (event.data.type === 'ROUTE_CHANGE' && !isNavigating) {
        const newPath = event.data.path;
        console.log("[host] received ROUTE_CHANGE", newPath);

        // Only navigate if the path is actually different
        if (newPath !== location.pathname) {
          console.log("[host] navigating to", newPath);
          setIsNavigating(true);
          navigate(newPath, { replace: true });

          // Reset navigation flag after a short delay
          setTimeout(() => setIsNavigating(false), 100);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [navigate, location.pathname, isNavigating]);
  
  return (
    <Suspense fallback={<div>{t('Loading Remote App...')}</div>}>
      {/* @ts-ignore - currentLanguage added for language sync */}
      <RemoteApp currentPath={location.pathname} currentLanguage={i18n.language} />
    </Suspense>
  );
}

const App = () => {
  const { t } = useTranslation();
  
  return (
    <BrowserRouter>
      <div className="content">
        <h1>{t('this is the host app')}</h1>
        
        <LanguageSelector />

        <nav style={{ marginBottom: '20px' }}>
          <Link to="/" style={{ marginRight: '10px' }}>{t('Home')}</Link>
          <Link to="/about" style={{ marginRight: '10px' }}>{t('About')}</Link>
          <Link to="/remote" style={{ marginRight: '10px' }}>{t('Remote App')}</Link>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/remote/*"
            element={<RemoteAppWrapper />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

function Home() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('Host Application Home')}</h1>
      <p>{t('This is the host application using React Router')}</p>
    </div>
  );
}

function About() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('About Host Application')}</h1>
      <p>{t('Host app with React Router routing')}</p>
    </div>
  );
}

export default App;
