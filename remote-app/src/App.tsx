import './App.css';
import {Router, RouterProvider} from "@tanstack/react-router";
import {useEffect, useState} from "react";
import {routeTree} from "./root.tsx";
import i18n from './i18n';

const router = new Router({
  routeTree,
  basepath: '/remote'
});

function App({ currentPath, currentLanguage }: { currentPath: string, currentLanguage?: string }) {
  const [isExternalNavigation, setIsExternalNavigation] = useState(false);

  // Sync language with host app
  useEffect(() => {
    if (currentLanguage && currentLanguage !== i18n.language) {
      console.log("[remote] syncing language to:", currentLanguage);
      i18n.changeLanguage(currentLanguage);
    }
  }, [currentLanguage]);

  // Listen for language change messages from host
  useEffect(() => {
    const handleLanguageChange = (event: MessageEvent) => {
      if (event.data.type === 'LANGUAGE_CHANGE') {
        const newLanguage = event.data.language;
        console.log("[remote] received LANGUAGE_CHANGE:", newLanguage);
        i18n.changeLanguage(newLanguage);
      }
    };

    window.addEventListener('message', handleLanguageChange);
    return () => window.removeEventListener('message', handleLanguageChange);
  }, []);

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
