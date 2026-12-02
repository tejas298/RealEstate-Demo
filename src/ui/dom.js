export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const h = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const img = (name) => `${import.meta.env.BASE_URL}images/${name}.jpg`;
export function toast(msg) {
  const t = h(`<div class="toast" role="status"></div>`);
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 3800);
}
