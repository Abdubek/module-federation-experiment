import './App.css';
import {Router, RouterProvider} from "@tanstack/react-router";
import {useEffect, useState} from "react";
import {routeTree} from "./root.tsx";

const router = new Router({
  routeTree,
  basepath: '/remote'
});

function App({ currentPath }: { currentPath: string }) {
  const [isExternalNavigation, setIsExternalNavigation] = useState(false);

  useEffect(() => {
    if (currentPath && currentPath.startsWith('/remote')) {
      const currentRouterPath = router.state.location.pathname;

      if (currentPath !== currentRouterPath) {
        console.log("[remote] syncing to host path:", currentPath);
        setIsExternalNavigation(true);

        router.navigate({ to: currentPath, replace: true })
          .finally(() => {
            setTimeout(() => setIsExternalNavigation(false), 200);
          });
      }
    }
  }, [currentPath]);

  useEffect(() => {
    const unsubscribe = router.subscribe('onLoad', () => {
      // Only notify parent if this wasn't triggered by external navigation
      if (!isExternalNavigation) {
        const newPath = router.state.location.pathname;
        console.log("[remote] internal navigation to:", newPath);

        // Only send message to parent, never manipulate history directly
        if (window.parent) {
          window.parent.postMessage({
            type: 'ROUTE_CHANGE',
            path: newPath
          }, '*');
        }
      }
    });

    return unsubscribe;
  }, [isExternalNavigation]);

  return <RouterProvider router={router} />;
}

export default App;
