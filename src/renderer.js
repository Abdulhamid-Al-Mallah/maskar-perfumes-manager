/* renderer.js — buildPages shell + confirm modal */

function buildPages() {
  const main = document.getElementById('mainContent');
  const modals = document.getElementById('modalContainer');

  // Create page sections
  NAV_ITEMS.forEach(id => {
    const sec = document.createElement('div');
    sec.className = 'page-section';
    sec.id = `page-${id}`;
    main.appendChild(sec);
  });
}
