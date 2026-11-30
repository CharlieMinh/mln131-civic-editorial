const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const printMode = location.search.includes('print-pdf');
const deck = new Reveal(document.querySelector('.reveal'), {
  width:1920, height:1080, margin:0, maxScale:2, minScale:.1,
  center:false, hash:true, controls:false, progress:true, slideNumber:'c/t',
  showSlideNumber:'all', transition:reduceMotion?'none':'fade', transitionSpeed:'fast',
  backgroundTransition:reduceMotion?'none':'fade', autoAnimate:false,
  scrollActivationWidth:0,
  pdfSeparateFragments:false, pdfMaxPagesPerSlide:1, showNotes:false,
  plugins:[RevealNotes]
});
window.deck = deck;
window.installDeckMotion(deck);
const nav = document.querySelector('.deck-controls');
const actions = {
  prev:() => deck.prev(),
  next:() => deck.next(),
  overview:() => deck.toggleOverview(),
  notes:() => deck.getPlugin('notes').open(),
  fullscreen:() => {
    const action = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    action?.catch(error => console.warn('Không thể mở chế độ toàn màn hình', error.message));
  }
};
function syncControls() {
  const {left,right} = deck.availableRoutes();
  nav.querySelector('[data-action=prev]').disabled = !left;
  nav.querySelector('[data-action=next]').disabled = !right;
  nav.querySelector('[data-action=overview]').setAttribute('aria-pressed', String(deck.isOverview()));
}
nav.addEventListener('click', event => {
  const key = event.target.closest('button')?.dataset.action;
  actions[key]?.();
});
if (printMode) nav.hidden = true;
for (const event of ['ready','slidechanged','overviewshown','overviewhidden']) deck.on(event,syncControls);
deck.initialize();
