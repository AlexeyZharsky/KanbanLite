# KanbanLite

Веб-приложение с аутентификацией для управления проектами и задачами с интерактивной Kanban доской. Позволяет организовать работу в проектах, отслеживать статус задач (To Do → In Progress → Done) и управлять проектами.

## Tech Stack

**Frontend:**
- React 19 с TypeScript
- Vite (build tool)
- React Router для навигации
- TanStack React Query для управления кэшем и синхронизацией данных
- Zustand для state management
- React Hook Form + Zod для валидации форм
- Hello Pangea DND для drag-and-drop функциональности

**Backend:**
- JSON Server (mock REST API)
- Axios для HTTP запросов

**Styling:**
- CSS3 с CSS переменными для theming
- Поддержка Light/Dark тем

## Features

### Аутентификация
- Регистрация новых пользователей
- Вход в систему
- Сохранение сессии (token-based)
- Разделение маршрутов — защищённые и гостевые

### Управление проектами
- Создание новых проектов
- Переименование проектов
- Удаление проектов со всеми задачами
- Выбор активного проекта через боковую панель

### Управление задачами
- Создание задач в проекте
- Перемещение задач между статусами (To Do ↔ In Progress ↔ Done) через drag-and-drop
- Редактирование названия задачи
- Удаление задач

### Интерфейс
- Адаптивная боковая панель с проектами
- Kanban доска с 3 колонками
- Переключение между Light/Dark темами
- Real-time обновление данных

## Структура проекта

```
src/
├── app/                    // Главные компоненты приложения
│   ├── App.tsx
│   ├── router/             // Маршруты и защита
│   └── providers/          // React Query провайдер
├── entities/               // Бизнес-сущности
│   ├── project/            // Проекты (API, модели, хуки)
│   ├── task/               // Задачи
│   └── user/               // Пользователь и аутентификация
├── features/               // Компоненты функциональности
│   ├── auth/               // Формы входа/регистрации
│   ├── create-project/
│   └── create-task/
├── pages/                  // Страницы приложения
├── widgets/                // Переиспользуемые виджеты
│   ├── kanban/             // Kanban доска
│   └── layout/             // Основной layout и sidebar
├── shared/                 // Общие утилиты и компоненты
└── styles/                 // Глобальные стили
```

## Как запустить

### Требования
- Node.js 18+

### Установка
```bash
npm install
```

### Разработка

Запустить frontend (Vite на порту 5173):
```bash
npm run dev
```

В отдельном терминале запустить JSON Server (mock API на порту 3000):
```bash
npm run json-server
```

Приложение будет доступно на `http://localhost:5173`

### Production build
```bash
npm run build
npm run preview
```

## API

Приложение использует JSON Server с REST API:

- `POST /auth/register` — регистрация
- `POST /auth/login` — вход
- `GET /projects` — получить все проекты пользователя
- `POST /projects` — создать проект
- `PATCH /projects/:id` — обновить проект
- `DELETE /projects/:id` — удалить проект
- `GET /tasks` — получить все задачи
- `POST /tasks` — создать задачу
- `PATCH /tasks/:id` — обновить задачу
- `DELETE /tasks/:id` — удалить задачу