import './App.css';
import {BrowserRouter, Routes, Route, Link, useLocation, useNavigate} from 'react-router-dom';
import {lazy, Suspense, useEffect, useState} from "react";

const RemoteApp = lazy(() => import('remote/App'));

function RemoteAppWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);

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
    <Suspense fallback={<div>Loading Remote App...</div>}>
      <RemoteApp currentPath={location.pathname} />
    </Suspense>
  );
}

const App = () => {
  return (
    <BrowserRouter>
      <div className="content">
        <h1>this is the host app</h1>

        <nav style={{ marginBottom: '20px' }}>
          <Link to="/" style={{ marginRight: '10px' }}>Home</Link>
          <Link to="/about" style={{ marginRight: '10px' }}>About</Link>
          <Link to="/remote" style={{ marginRight: '10px' }}>Remote App</Link>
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
  return (
    <div>
      <h1>Host Application Home</h1>
      <p>This is the host application using React Router</p>
    </div>
  );
}

function About() {
  return (
    <div>
      <h1>About Host Application</h1>
      <p>Host app with React Router routing</p>
    </div>
  );
}

export default App;
