/* Dashboard status menus, shared by every topic. No dependencies.
   Usage: <script src="assets/status.js"></script> at the end of index.html.
   Turns each card's <span class="status" data-s="..."> into a menu. The learner's choice is saved in this browser
   (localStorage), one entry per page. If data-s is edited in the file later, the file wins over the older choice. */
(() => {
  const KEY = 'status:' + location.pathname;
  let marks = {};
  try { marks = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { console.warn('Saved statuses could not be read', err); }
  document.querySelectorAll('.card').forEach((card) => {
    const status = card.querySelector('.status'), title = card.querySelector('h3').textContent, file = status.dataset.s;
    const menu = document.createElement('select');
    menu.setAttribute('aria-label', `Status of ${title}`);
    menu.append(...['not started', 'watched', 'understood'].map((s) => new Option(s, s)));
    menu.value = status.dataset.s = marks[title]?.file === file ? marks[title].mark : file;
    menu.onchange = () => {
      status.dataset.s = menu.value;
      marks[title] = {file, mark: menu.value};
      try { localStorage.setItem(KEY, JSON.stringify(marks)); } catch (err) { console.warn('Status could not be saved', err); }
    };
    status.replaceChildren(menu);
  });
})();
