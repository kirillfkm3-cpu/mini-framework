function TodoView(state, setState, filter, Aura) {
  const filtered = state.todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const remaining = state.todos.filter((todo) => !todo.completed).length;
  const hasCompleted = state.todos.some((todo) => todo.completed);

  return Aura.h('section', { className: 'todoapp' }, [
    Aura.h('header', { className: 'header' }, [
      Aura.h('h1', {}, 'задачи'),
      Aura.h('input', {
        className: 'new-todo',
        placeholder: 'Что нужно сделать?',
        autoFocus: true,
        value: state.newTodo || '',
        onKeyDown: (e) => {
          if (e.key !== 'Enter') return;
          const title = e.target.value.trim();
          if (!title) return;
          setState({ todos: [...state.todos, { id: Date.now(), title, completed: false }], newTodo: '' });
          e.target.value = '';
        },
        onInput: (e) => setState({ newTodo: e.target.value })
      })
    ]),
    state.todos.length > 0
      ? Aura.h('section', { className: 'main' }, [
          Aura.h('input', {
            id: 'toggle-all',
            className: 'toggle-all',
            type: 'checkbox',
            checked: remaining === 0 && state.todos.length > 0,
            onChange: () => {
              const allDone = state.todos.every((todo) => todo.completed);
              setState({ todos: state.todos.map((todo) => ({ ...todo, completed: !allDone })) });
            }
          }),
          Aura.h('label', { htmlFor: 'toggle-all' }, 'Отметить все'),
          Aura.h('ul', { className: 'todo-list' },
            filtered.map((todo) =>
              Aura.h(
                'li',
                {
                  key: todo.id,
                  className: `todo ${todo.completed ? 'completed' : ''} ${state.editing === todo.id ? 'editing' : ''}`
                },
                [
                  Aura.h('div', { className: 'view' }, [
                    Aura.h('input', {
                      className: 'toggle',
                      type: 'checkbox',
                      checked: todo.completed,
                      onChange: () =>
                        setState({
                          todos: state.todos.map((item) =>
                            item.id === todo.id ? { ...item, completed: !item.completed } : item
                          )
                        })
                    }),
                    state.editing === todo.id
                      ? Aura.h('input', {
                          className: 'edit',
                          type: 'text',
                          value: state.editText,
                          autoFocus: true,
                          onInput: (e) => setState({ editText: e.target.value }),
                          onKeyDown: (e) => {
                            if (e.key === 'Enter') {
                              const title = state.editText.trim();
                              if (title) {
                                setState({
                                  todos: state.todos.map((item) =>
                                    item.id === todo.id ? { ...item, title } : item
                                  ),
                                  editing: null,
                                  editText: ''
                                });
                              } else {
                                setState({
                                  todos: state.todos.filter((item) => item.id !== todo.id),
                                  editing: null,
                                  editText: ''
                                });
                              }
                            } else if (e.key === 'Escape') {
                              setState({ editing: null, editText: '' });
                            }
                          },
                          onBlur: () => setState({ editing: null, editText: '' })
                        })
                      : Aura.h(
                          'label',
                          {
                            onDblClick: () =>
                              setState({ editing: todo.id, editText: todo.title })
                          },
                          todo.title
                        ),
                    Aura.h('button', {
                      className: 'destroy',
                      onClick: () => setState({ todos: state.todos.filter((item) => item.id !== todo.id) })
                    })
                  ])
                ]
              )
            )
          )
        ])
      : null,
    state.todos.length > 0
      ? Aura.h('footer', { className: 'footer' }, [
          Aura.h('span', { className: 'todo-count' }, [
            Aura.h('strong', {}, remaining),
            ` ${remaining === 1 ? 'задача осталось' : remaining < 5 ? 'задачи осталось' : 'задач осталось'}`
          ]),
          Aura.h('ul', { className: 'filters' }, [
            Aura.h('li', {}, Aura.h('a', { href: '#/', className: filter === 'all' ? 'selected' : '' }, 'Все')),
            Aura.h('li', {}, Aura.h('a', { href: '#/active', className: filter === 'active' ? 'selected' : '' }, 'Активные')),
            Aura.h('li', {}, Aura.h('a', { href: '#/completed', className: filter === 'completed' ? 'selected' : '' }, 'Завершенные'))
          ]),
          hasCompleted
            ? Aura.h(
                'button',
                {
                  className: 'clear-completed',
                  onClick: () => setState({ todos: state.todos.filter((item) => !item.completed) })
                },
                'Очистить завершенные'
              )
            : null
        ])
      : null
  ]);
}

Aura.init({
  mountPoint: '#app',
  state: { todos: [], editing: null, editText: '', newTodo: '' },
  routes: { '/': TodoView, '/active': TodoView, '/completed': TodoView }
});