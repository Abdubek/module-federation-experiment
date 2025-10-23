# 📋 ПЛАН НАСТРОЙКИ i18n С СИНХРОНИЗАЦИЕЙ ЯЗЫКА

## 🏠 HOST APP - План Реализации

### 1️⃣ Установка Зависимостей
```bash
npm install react-i18next i18next i18next-http-backend --save
```

**Пакеты:**
- `i18next` - ядро библиотеки интернационализации
- `react-i18next` - React биндинги для i18next
- `i18next-http-backend` - плагин для загрузки переводов из JSON файлов

---

### 2️⃣ Создание Файлов Переводов

**Структура папок:**
```
host-app/
└── public/
    └── locales/
        ├── en/
        │   └── translation.json
        └── fr/
            └── translation.json
```

**Файл: `public/locales/en/translation.json`**
```json
{
  "Welcome to React": "Welcome to React and react-i18next",
  "Host Application Home": "Host Application Home",
  "This is the host application using React Router": "This is the host application using React Router",
  "About Host Application": "About Host Application",
  "Host app with React Router routing": "Host app with React Router routing",
  "this is the host app": "this is the host app",
  "Home": "Home",
  "About": "About",
  "Remote App": "Remote App",
  "Loading Remote App...": "Loading Remote App...",
  "Language": "Language",
  "English": "English",
  "French": "French"
}
```

**Файл: `public/locales/fr/translation.json`**
```json
{
  "Welcome to React": "Bienvenue à React et react-i18next",
  "Host Application Home": "Accueil de l'Application Hôte",
  "This is the host application using React Router": "Ceci est l'application hôte utilisant React Router",
  "About Host Application": "À propos de l'Application Hôte",
  "Host app with React Router routing": "Application hôte avec routage React Router",
  "this is the host app": "ceci est l'application hôte",
  "Home": "Accueil",
  "About": "À propos",
  "Remote App": "Application Distante",
  "Loading Remote App...": "Chargement de l'Application Distante...",
  "Language": "Langue",
  "English": "Anglais",
  "French": "Français"
}
```

---

### 3️⃣ Настройка i18n

**Файл: `src/i18n.ts`**
```typescript
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from 'i18next-http-backend';

i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: "en",
    fallbackLng: "en",
    
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
```

---

### 4️⃣ Импорт i18n в Приложение

**Файл: `src/index.tsx`**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import './i18n';  // ← Добавить этот импорт
import App from './App';

const rootEl = document.getElementById('root');
if (rootEl) {
  const root = ReactDOM.createRoot(rootEl);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
```

---

### 5️⃣ Создание Компонента Выбора Языка

**В файле: `src/App.tsx`** добавить:

```typescript
import { useTranslation } from 'react-i18next';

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
```

---

### 6️⃣ Передача Языка в Remote App

**В компоненте RemoteAppWrapper добавить:**

```typescript
function RemoteAppWrapper() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);
  const { t, i18n } = useTranslation();  // ← Добавить i18n

  // ... существующий код для роутинга ...
  
  return (
    <Suspense fallback={<div>{t('Loading Remote App...')}</div>}>
      {/* @ts-ignore - currentLanguage added for language sync */}
      <RemoteApp 
        currentPath={location.pathname} 
        currentLanguage={i18n.language}  // ← Передать текущий язык
      />
    </Suspense>
  );
}
```

---

### 7️⃣ Использование Переводов в Компонентах

**Пример использования:**
```typescript
function Home() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('Host Application Home')}</h1>
      <p>{t('This is the host application using React Router')}</p>
    </div>
  );
}
```

---

### 8️⃣ Module Federation Config (НЕ делать i18next singleton)

**Файл: `rsbuild.config.ts`**
```typescript
export default defineConfig({
  plugins: [pluginReact()],
  moduleFederation: {
    options: {
      name: "host",
      remotes: {
        remote: 'remote@http://localhost:3001/remoteEntry.js',
      },
      shared: {
        react: {
          singleton: true,
          eager: true,
          requiredVersion: '^18.3.1',
        },
        'react-dom': {
          singleton: true,
          eager: true,
          requiredVersion: '^18.3.1',
        },
        // НЕ делать i18next singleton - каждое приложение имеет свой инстанс
      },
    }
  }
});
```

---

## 📡 REMOTE APP - План Реализации

### 1️⃣ Установка Зависимостей
```bash
npm install react-i18next i18next i18next-http-backend --save
```

---

### 2️⃣ Создание Файлов Переводов

**Структура папок:**
```
remote-app/
└── public/
    └── locales/
        ├── en/
        │   └── translation.json
        └── fr/
            └── translation.json
```

**Файл: `public/locales/en/translation.json`**
```json
{
  "Remote Application (TanStack Router)": "Remote Application (TanStack Router)",
  "Remote Home": "Remote Home",
  "Dashboard": "Dashboard",
  "Settings": "Settings",
  "Remote Home Page": "Remote Home Page",
  "This is the remote application using TanStack Router": "This is the remote application using TanStack Router",
  "Running independently with its own routing system": "Running independently with its own routing system",
  "Remote application dashboard with TanStack Router": "Remote application dashboard with TanStack Router",
  "Dashboard Features:": "Dashboard Features:",
  "Analytics": "Analytics",
  "Reports": "Reports",
  "User Management": "User Management"
}
```

**Файл: `public/locales/fr/translation.json`**
```json
{
  "Remote Application (TanStack Router)": "Application Distante (TanStack Router)",
  "Remote Home": "Accueil Distant",
  "Dashboard": "Tableau de Bord",
  "Settings": "Paramètres",
  "Remote Home Page": "Page d'Accueil Distante",
  "This is the remote application using TanStack Router": "Ceci est l'application distante utilisant TanStack Router",
  "Running independently with its own routing system": "Fonctionnant indépendamment avec son propre système de routage",
  "Remote application dashboard with TanStack Router": "Tableau de bord de l'application distante avec TanStack Router",
  "Dashboard Features:": "Fonctionnalités du Tableau de Bord:",
  "Analytics": "Analytiques",
  "Reports": "Rapports",
  "User Management": "Gestion des Utilisateurs"
}
```

---

### 3️⃣ Настройка i18n с Абсолютным URL

**Файл: `src/i18n.ts`**
```typescript
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from 'i18next-http-backend';

// URL remote app сервера (в продакшене использовать переменную окружения)
const REMOTE_APP_URL = 'http://localhost:3001';

// Каждое приложение имеет свой i18n инстанс
i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: "en",
    fallbackLng: "en",
    
    backend: {
      // Загрузка переводов с собственного сервера remote app
      loadPath: `${REMOTE_APP_URL}/locales/{{lng}}/{{ns}}.json`,
    },
    
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
```

**❗️ ВАЖНО:** Remote app должен загружать переводы с абсолютного URL своего сервера, иначе он будет загружать переводы host app!

---

### 4️⃣ Импорт i18n и Добавление Синхронизации Языка

**Файл: `src/App.tsx`**
```typescript
import './App.css';
import {Router, RouterProvider} from "@tanstack/react-router";
import {useEffect, useState} from "react";
import {routeTree} from "./root.tsx";
import i18n from './i18n';  // ← Импортировать i18n

const router = new Router({
  routeTree,
  basepath: '/remote'
});

function App({ currentPath, currentLanguage }: { currentPath: string, currentLanguage?: string }) {
  const [isExternalNavigation, setIsExternalNavigation] = useState(false);

  // Синхронизация языка через prop от host app
  useEffect(() => {
    if (currentLanguage && currentLanguage !== i18n.language) {
      console.log("[remote] syncing language to:", currentLanguage);
      i18n.changeLanguage(currentLanguage);
    }
  }, [currentLanguage]);

  // Слушатель сообщений о смене языка от host app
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

  // ... остальной код для роутинга ...
  
  return <RouterProvider router={router} />;
}

export default App;
```

---

### 5️⃣ Использование Переводов в Компонентах

**Файл: `src/root.tsx`** - пример:
```typescript
import { useTranslation } from 'react-i18next';

function RootComponent() {
  const { t } = useTranslation();
  
  return (
    <div>
      <h2>{t('Remote Application (TanStack Router)')}</h2>
      <Link to="/remote/home">{t('Remote Home')}</Link>
      <Link to="/remote/dashboard">{t('Dashboard')}</Link>
    </div>
  );
}
```

---

### 6️⃣ Module Federation Config

**Файл: `rsbuild.config.ts`**
```typescript
export default defineConfig({
  plugins: [pluginReact()],
  moduleFederation: {
    options: {
      name: 'remote',
      filename: "remoteEntry.js",
      exposes: {
        './App': './src/App.jsx',
      },
      shared: {
        react: {
          singleton: true,
          eager: false,
          requiredVersion: '^18.3.1',
        },
        'react-dom': {
          singleton: true,
          eager: false,
          requiredVersion: '^18.3.1',
        },
        // НЕ делать i18next singleton - каждое приложение имеет свой инстанс
      },
    },
  },
});
```

---

## 🎯 Как Это Работает

### Архитектура Синхронизации:

1. **Отдельные i18n Инстансы:**
   - Host app: свой i18n инстанс
   - Remote app: свой i18n инстанс
   - Не используют shared singleton через Module Federation

2. **Синхронизация Языка:**
   - **Через Props:** Host передает `currentLanguage` в Remote app при рендере
   - **Через PostMessage:** Host отправляет `LANGUAGE_CHANGE` сообщение при смене языка
   - Remote app слушает оба способа и синхронизирует язык

3. **Загрузка Переводов:**
   - Host app загружает: `/locales/{{lng}}/{{ns}}.json` (относительный путь)
   - Remote app загружает: `http://localhost:3001/locales/{{lng}}/{{ns}}.json` (абсолютный путь к своему серверу)

### Преимущества:
- ✅ Полная независимость приложений
- ✅ Нет конфликтов с singleton
- ✅ Каждое приложение загружает свои переводы
- ✅ Синхронизация языка работает через postMessage
- ✅ Легко масштабируется на множество remote apps

---

## 📝 Чеклист Проверки

### Host App:
- [ ] Установлены пакеты: `i18next`, `react-i18next`, `i18next-http-backend`
- [ ] Созданы файлы переводов в `public/locales/en/` и `public/locales/fr/`
- [ ] Создан `src/i18n.ts` с конфигурацией
- [ ] Импортирован `i18n` в `src/index.tsx`
- [ ] Создан компонент `LanguageSelector`
- [ ] В `LanguageSelector` отправляется `postMessage` при смене языка
- [ ] `RemoteApp` получает prop `currentLanguage={i18n.language}`
- [ ] i18next НЕ в shared Module Federation

### Remote App:
- [ ] Установлены пакеты: `i18next`, `react-i18next`, `i18next-http-backend`
- [ ] Созданы файлы переводов в `public/locales/en/` и `public/locales/fr/`
- [ ] Создан `src/i18n.ts` с **абсолютным URL** для загрузки переводов
- [ ] App компонент принимает prop `currentLanguage`
- [ ] Добавлен `useEffect` для синхронизации через prop
- [ ] Добавлен `useEffect` со слушателем `LANGUAGE_CHANGE` сообщений
- [ ] i18next НЕ в shared Module Federation
- [ ] Переводы используются через `useTranslation()` hook

---

## 🚀 Результат

После реализации этого плана у вас будет:

1. **Host app** с языковым селектором, который управляет языком всего приложения
2. **Remote app** который автоматически синхронизируется с языком host app
3. **Отдельные переводы** для каждого приложения в JSON файлах
4. **Полная независимость** приложений друг от друга
5. **Синхронизация языка** через postMessage и props

Этот план готов для использования в любом другом проекте с Module Federation! 🎉
