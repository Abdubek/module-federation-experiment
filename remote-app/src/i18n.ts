import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from 'i18next-http-backend';

const REMOTE_APP_URL = 'http://localhost:3001';

// Each app has its own i18n instance
i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: "en",
    fallbackLng: "en",
    
    backend: {
      // Load translations from remote app's own server
      loadPath: `${REMOTE_APP_URL}/locales/{{lng}}/{{ns}}.json`,
    },
    
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
