import {createRootRoute, createRoute, Link, Outlet} from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

function RootComponent() {
  const { t } = useTranslation();
  
  return (
    <div style={{ padding: '20px', border: '2px solid blue', margin: '10px' }}>
      <h2>{t('Remote Application (TanStack Router)')}</h2>
      <nav style={{ marginBottom: '20px' }}>
        <Link
          to="/remote/home"
          style={{ marginRight: '10px' }}
          onClick={(e) => {
            // Update host router when clicking remote links
            if (window.parent && window.parent !== window) {
              e.preventDefault();
              window.parent.postMessage({
                type: 'NAVIGATE',
                path: '/remote/home'
              }, '*');
            }
          }}
        >
          {t('Remote Home')}
        </Link>
        <Link
          to="/remote/dashboard"
          style={{ marginRight: '10px' }}
          onClick={(e) => {
            if (window.parent && window.parent !== window) {
              e.preventDefault();
              window.parent.postMessage({
                type: 'NAVIGATE',
                path: '/remote/dashboard'
              }, '*');
            }
          }}
        >
          {t('Dashboard')}
        </Link>
        <Link
          to="/remote/settings"
          style={{ marginRight: '10px' }}
          onClick={(e) => {
            if (window.parent && window.parent !== window) {
              e.preventDefault();
              window.parent.postMessage({
                type: 'NAVIGATE',
                path: '/remote/settings'
              }, '*');
            }
          }}
        >
          {t('Settings')}
        </Link>
      </nav>
      <Outlet />
    </div>
  );
}

export const rootRoute = createRootRoute({
  component: RootComponent,
});


function HomeComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h3>{t('Remote Home Page')}</h3>
      <p>{t('This is the remote application using TanStack Router')}</p>
      <p>{t('Running independently with its own routing system')}</p>
    </div>
  );
}

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/remote/home',
  component: HomeComponent,
});

function DashboardComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h3>{t('Dashboard')}</h3>
      <p>{t('Remote application dashboard with TanStack Router')}</p>
      <div style={{ background: '#f0f0f0', padding: '10px', margin: '10px 0' }}>
        <h4>{t('Dashboard Features:')}</h4>
        <ul>
          <li>{t('Analytics')}</li>
          <li>{t('Reports')}</li>
          <li>{t('User Management')}</li>
        </ul>
      </div>
    </div>
  );
}

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/remote/dashboard',
  component: DashboardComponent,
});

export const routeTree = rootRoute.addChildren([
  homeRoute,
  dashboardRoute,
]);

