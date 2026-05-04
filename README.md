# 🌟 Aura Framework
Лёгкий JavaScript-фреймворк с инверсией управления (IoC). Реализует TodoMVC без внешних библиотек.

## 📖 Ключевые возможности
| Модуль | Как работает |
|--------|-------------|
| **Абстракция DOM** | Виртуальное дерево (`h()`). Фреймворк сравнивает новое и старое состояние DOM и обновляет только изменённые узлы, атрибуты и текст. |
| **Управление состоянием** | Единое хранилище (`store`). Компоненты получают данные через замыкания. `setState()` автоматически уведомляет подписчиков. |
| **Маршрутизация** | Hash-based роутер (`#/`, `#/активные`, `#/завершенные`). Полная синхронизация URL, состояния и представления. |
| **Обработка событий** | Декларативный API. Вместо прямого `addEventListener` используются пропсы `onClick`, `onInput`, `onKeydown` внутри VDOM. |

## 🛠️ Инверсия управления (IoC)
В отличие от библиотек, где вы вызываете методы, здесь **фреймворк управляет жизненным циклом**:
1. Вы описываете начальное состояние и карту маршрутов.
2. `Aura.init()` перехватывает управление.
3. Фреймворк самостоятельно подписывается на `hashchange`, изменения состояния и перерисовывает интерфейс.
4. Вы пишете только чистые функции-компоненты, возвращающие VDOM.

## 🚀 Запуск проекта
```bash
npm start
```

## 📚 Документация

### Создание элементов
Используйте функцию `Aura.h()` для создания виртуальных элементов:

```javascript
// Простой div
const div = Aura.h('div', { className: 'my-class' }, 'Hello World');

// Элемент с вложенными детьми
const list = Aura.h('ul', {}, [
  Aura.h('li', {}, 'Item 1'),
  Aura.h('li', {}, 'Item 2')
]);
```

### Добавление атрибутов
Атрибуты передаются во втором аргументе:

```javascript
const input = Aura.h('input', {
  type: 'text',
  placeholder: 'Enter text',
  className: 'form-input',
  id: 'my-input'
});
```

### Обработка событий
События добавляются как пропсы с префиксом `on`:

```javascript
const button = Aura.h('button', {
  onClick: () => console.log('Clicked!'),
  onMouseOver: (e) => e.target.style.background = 'blue'
}, 'Click me');
```

### Вложение элементов
Дети передаются в третьем аргументе как массив:

```javascript
const form = Aura.h('form', { onSubmit: handleSubmit }, [
  Aura.h('input', { type: 'text', placeholder: 'Name' }),
  Aura.h('button', { type: 'submit' }, 'Submit')
]);
```

### Управление состоянием
Создайте store и используйте его в компонентах:

```javascript
const store = Aura.createStore({ count: 0 });

function Counter(state, setState) {
  return Aura.h('div', {}, [
    Aura.h('p', {}, `Count: ${state.count}`),
    Aura.h('button', {
      onClick: () => setState({ count: state.count + 1 })
    }, 'Increment')
  ]);
}
```

### Маршрутизация
Определите маршруты в `Aura.init()`:

```javascript
Aura.init({
  mountPoint: '#app',
  state: { page: 'home' },
  routes: {
    '/': HomeView,
    '/about': AboutView,
    '/contact': ContactView
  }
});
```

В компонентах используйте ссылки с `href="#/path"` для навигации.

### Полный пример
```javascript
function App(state, setState) {
  return Aura.h('div', { className: 'app' }, [
    Aura.h('h1', {}, 'My App'),
    Aura.h('button', {
      onClick: () => setState({ message: 'Hello!' })
    }, 'Say Hello'),
    Aura.h('p', {}, state.message || 'Click the button')
  ]);
}

Aura.init({
  mountPoint: '#app',
  state: { message: null },
  routes: { '/': App }
});
```

## 🔧 Почему так работает
- **VDOM**: `Aura.h()` создаёт лёгкие JS-объекты вместо реальных DOM-элементов. `Aura._diff()` сравнивает их и обновляет только различия.
- **Store**: Единое место для состояния. Подписчики автоматически перерисовываются при изменениях.
- **Router**: Синхронизирует URL с состоянием через hash. Компоненты получают фильтр как параметр.
- **Events**: Пропсы `on*` преобразуются в `addEventListener` внутри фреймворка, скрывая детали от разработчика.

Теперь вы можете использовать Aura Framework для создания интерактивных веб-приложений!