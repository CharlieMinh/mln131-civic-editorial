/* Reveal owns navigation. GSAP scopes entrance effects to the active slide. */
window.installDeckMotion = function (deck) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const printing = location.search.includes('print-pdf');
  let context;
  function stop() {
    context?.revert();
    context = undefined;
  }
  function play(slide) {
    stop();
    if (!slide || printing || preference.matches || deck.isOverview()) return;
    context = gsap.context(() => {
      const timeline = gsap.timeline({defaults:{ease:'power2.out'}});
      timeline.from('[data-head]', {y:19, opacity:.28, duration:.52}, 0);
      const items = slide.querySelectorAll('[data-step]');
      if (items.length) timeline.from(items, {y:12, opacity:.38, duration:.36, stagger:.11}, .16);
      const paths = slide.querySelectorAll('.draw');
      if (paths.length) timeline.fromTo(paths, {strokeDasharray:1, strokeDashoffset:1}, {strokeDashoffset:0, duration:slide.classList.contains('timeline')?.74:1.02}, .12);
      if (slide.classList.contains('cover')) timeline.from('.cover-photo img', {scale:1.035, duration:1.35}, 0);
      if (slide.classList.contains('documentary')) timeline.from('.report-figure img', {clipPath:'inset(0 0 0 100%)', duration:.8}, .15);
    }, slide);
  }
  deck.on('ready', ({currentSlide}) => play(currentSlide));
  deck.on('slidechanged', ({currentSlide}) => play(currentSlide));
  deck.on('overviewshown', stop);
  deck.on('overviewhidden', () => play(deck.getCurrentSlide()));
  preference.addEventListener('change', () => {
    deck.configure({transition:preference.matches?'none':'fade'});
    play(deck.getCurrentSlide());
  });
  addEventListener('beforeprint', stop);
};
