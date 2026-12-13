export const escapeHTML = text => String(text).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

export const section = (label, contents) => `<div><p class="stage-title">${label}</p>${contents}</div>`;
export const tiles = contents => `<div class="tiles">${contents}</div>`;
export const tile = (label, value, selected = false) => `
  <div class="tile ${selected ? 'selected' : ''}"><small>${label}</small><strong>${value}</strong></div>`;

export const action = (id, label, primary = false) =>
  `<button type="button" class="button ${primary ? 'button-primary' : ''}" data-action="${id}">${label}</button>`;

export function panel(root, actions, initial = '') {
  const stage = root.querySelector('.stage');
  const controls = root.querySelector('.controls');
  const live = root.querySelector('.live');
  stage.innerHTML = initial;
  controls.innerHTML = actions;
  const get = id => controls.querySelector('[data-action="' + id + '"]');
  return {
    stage,
    get,
    status(message) {
      if (live.textContent !== message) live.textContent = message;
    },
    toggle(id, selected) {
      const button = get(id);
      button.setAttribute('aria-pressed', String(Boolean(selected)));
      button.classList.toggle('control-on', Boolean(selected));
    },
    label(id, label) {
      const button = get(id);
      if (button.textContent !== label) button.textContent = label;
    }
  };
}

// Tells the practice rounds of Leandro's copy what the lab shows now (docs/MUDANCAS_NO_ORIGINAL.md).
export const report = (root, state) => root.dispatchEvent(new CustomEvent('lab-state', { detail: state }));

export function bind(root, handle) {
  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (button && root.contains(button)) handle(button.dataset.action);
  });
}
