/* Product tour video in a dialog; without JavaScript the link opens the video file */
(() => {
  const tour = document.getElementById('product-tour');
  const video = tour?.querySelector('video');
  document.querySelectorAll('[data-open-tour]').forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      tour.showModal();
      if (!video.hasAttribute('src')) {
        video.src = video.dataset.src;
        video.load();
      }
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});
    });
  });
  tour?.querySelector('[data-close-tour]')?.addEventListener('click', () => tour.close());
  tour?.addEventListener('click', event => {
    if (event.target !== tour) return;
    const rect = tour.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) tour.close();
  });
  tour?.addEventListener('close', () => video.pause());
})();
