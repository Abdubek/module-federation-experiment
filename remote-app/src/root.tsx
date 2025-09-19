import {createRootRoute, createRoute, Link, Outlet} from '@tanstack/react-router';

export const rootRoute = createRootRoute({
  component: () => (
    <div style={{ padding: '20px', border: '2px solid blue', margin: '10px' }}>
      <h2>Remote Application (TanStack Router)</h2>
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
          Remote Home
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
          Dashboard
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
          Settings
        </Link>
      </nav>
      <Outlet />
    </div>
  ),
});


const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/remote/home',
  component: () => (
    <div>
      <h3>Remote Home Page</h3>
      <p>This is the remote application using TanStack Router</p>
      <p>Running independently with its own routing system</p>
    </div>
  ),
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/remote/dashboard',
  component: () => (
    <div>
      <h3>Dashboard</h3>
      <p>Remote application dashboard with TanStack Router</p>
      <div style={{ background: '#f0f0f0', padding: '10px', margin: '10px 0' }}>
        <h4>Dashboard Features:</h4>
        <ul>
          <li>Analytics</li>
          <li>Reports</li>
          <li>User Management</li>
        </ul>
      </div>
    </div>
  ),
});

export const routeTree = rootRoute.addChildren([
  homeRoute,
  dashboardRoute,
]);

