(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const es = document.documentElement.lang === 'es';
  const video = one('video');
  const overlay = one('.watch');
  const player = one('.player');

  all('[data-play]').forEach(control => control.addEventListener('click', event => {
    event.preventDefault();
    overlay.hidden = true;
    if (control !== overlay) player.scrollIntoView({block: 'center'});
    video.controls = true;
    if (video.ended) video.currentTime = 0;
    video.play().catch(() => { video.controls = true; });
    video.focus({preventScroll: true});
  }));
  video.addEventListener('ended', () => { overlay.hidden = false; video.controls = false; });
  video.addEventListener('play', () => { overlay.hidden = true; video.controls = true; });
  video.controls = false;
  player.classList.add('interactive');

  let timer;
  all('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const el = document.getElementById(button.dataset.copy);
    const toast = one('#feedback');
    try {
      await navigator.clipboard.writeText(el.innerText);
      toast.textContent = es ? 'Copiado' : 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(el);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      toast.textContent = es ? 'Seleccionado. Usá Copiar.' : 'Text selected. Use Copy.';
    }
    clearTimeout(timer);
    timer = setTimeout(() => {toast.textContent = '';}, 2200);
  }));

  const modal = one('dialog');
  if (!modal.showModal) return;
  let items, index;
  function show(offset) {
    index = (index + offset + items.length) % items.length;
    const item = items[index];
    const img = one('.full');
    img.src = item.href;
    img.alt = item.querySelector('img').alt;
    img.classList.toggle('logo-view', item.classList.contains('logo'));
    one('.modal-foot a').href = item.href;
    one('.caption').textContent = item.dataset.name;
    one('.count').textContent = (index+1) + ' / ' + items.length;
  }
  all('.preview').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    items = [...link.closest('.gallery').querySelectorAll('.preview')];
    index = items.indexOf(link);
    show(0);
    modal.showModal();
  }));
  one('.close').onclick = () => modal.close();
  one('.prev').onclick = () => show(-1);
  one('.next').onclick = () => show(1);
  modal.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(-1);
    if (event.key === 'ArrowRight') show(1);
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) modal.close();
  });
})();
