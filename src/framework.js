const Aura = {
  h: (tag, props = {}, children = []) => ({
    tag,
    props: { ...props },
    children: [children].flat().filter(c => c != null)
  }),
  _isText: (v) => typeof v === 'string' || typeof v === 'number',
  _createEl: (v) => {
    if (Aura._isText(v)) return document.createTextNode(String(v));
    const el = document.createElement(v.tag);
    for (const [k, val] of Object.entries(v.props || {})) {
      if (k === 'key') continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), val);
      else if (k === 'className') el.className = val;
      else if (k === 'htmlFor') el.htmlFor = val;
      else if (k in el) el[k] = val;
      else el.setAttribute(k, val);
    }
    v.children.forEach(c => el.appendChild(Aura._createEl(c)));
    return el;
  },
  _updateProps: (el, oldProps = {}, newProps = {}) => {
    for (const k in newProps) {
      if (oldProps[k] === newProps[k]) continue;
      if (k === 'key') continue;
      if (k.startsWith('on')) {
        const type = k.slice(2).toLowerCase();
        if (oldProps[k]) el.removeEventListener(type, oldProps[k]);
        el.addEventListener(type, newProps[k]);
      } else if (k === 'className') el.className = newProps[k];
      else if (k === 'htmlFor') el.htmlFor = newProps[k];
      else if (k in el) el[k] = newProps[k];
      else el.setAttribute(k, newProps[k]);
    }
    for (const k in oldProps) {
      if (!(k in newProps)) {
        if (k === 'key') continue;
        if (k.startsWith('on')) el.removeEventListener(k.slice(2).toLowerCase(), oldProps[k]);
        else if (k === 'className') el.className = '';
        else if (k === 'htmlFor') el.htmlFor = '';
        else if (k in el) el[k] = '';
        else el.removeAttribute(k);
      }
    }
  },
  _isSameType: (a, b) => {
    if (Aura._isText(a) && Aura._isText(b)) return true;
    if (!Aura._isText(a) && !Aura._isText(b)) return a.tag === b.tag;
    return false;
  },
  _diff: (parent, oldV, newV, index = 0) => {
    const existing = parent.childNodes[index];

    if (!newV) {
      while (parent.childNodes.length > index) {
        parent.removeChild(parent.childNodes[index]);
      }
      return null;
    }

    if (!existing) {
      parent.appendChild(Aura._createEl(newV));
      return newV;
    }

    if (!Aura._isSameType(oldV, newV)) {
      parent.replaceChild(Aura._createEl(newV), existing);
      return newV;
    }

    if (Aura._isText(newV)) {
      if (existing.textContent !== String(newV)) existing.textContent = String(newV);
      return newV;
    }

    Aura._updateProps(existing, oldV.props || {}, newV.props || {});

    const oldChildren = oldV.children || [];
    const newChildren = newV.children || [];
    const max = Math.max(oldChildren.length, newChildren.length);
    
    for (let i = 0; i < max; i++) {
      Aura._diff(existing, oldChildren[i], newChildren[i], i);
    }

    return newV;
  },
  render: (vnode, container) => {
    container._auraVnode = Aura._diff(container, container._auraVnode, vnode, 0);
    return container._auraVnode;
  },
  createStore: (init) => {
    let state = { ...init };
    const subs = [];
    return {
      get: () => ({ ...state }),
      set: (u) => { Object.assign(state, u); subs.forEach(fn => fn(state)); },
      subscribe: fn => { subs.push(fn); return () => subs.splice(subs.indexOf(fn), 1); }
    };
  },
  createRouter: (routes, outlet, store) => {
    const render = () => {
      const hash = window.location.hash.slice(1) || '/';
      const path = hash.startsWith('/active') ? '/active' : hash.startsWith('/completed') ? '/completed' : '/';
      const filter = path === '/active' ? 'active' : path === '/completed' ? 'completed' : 'all';
      const handler = routes[path] || routes['/'];
      Aura.render(handler(store.get(), store.set, filter, Aura), outlet);
    };
    window.addEventListener('hashchange', render);
    window.addEventListener('load', render);
    store.subscribe(render);
  },
  init: (config) => {
    const outlet = document.querySelector(config.mountPoint);
    const store = Aura.createStore(config.state);
    Aura.createRouter(config.routes, outlet, store);
    return { store };
  }
};