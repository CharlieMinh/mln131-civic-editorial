(() => {
  const exercise = document.querySelector('#on-tap');
  const cards = [...exercise.querySelectorAll('.exercise-card')];
  const reset = exercise.querySelector('.exercise-reset');
  const status = exercise.querySelector('.exercise-status');
  const order = [];

  function render() {
    for (const card of cards) {
      const position = order.indexOf(card) + 1;
      card.setAttribute('aria-pressed', String(Boolean(position)));
      card.querySelector('.exercise-rank').textContent = position || '—';
      card.querySelector('.exercise-card-position').textContent =
        position ? ', vị trí ' + position : '';
    }
    reset.disabled = order.length === 0;
    status.textContent = order.length === cards.length
      ? 'Đủ 4 thẻ. Sang slide 14 để đối chiếu.'
      : 'Đã chọn ' + order.length + '/' + cards.length + ' thẻ.';
  }

  for (const card of cards) {
    card.addEventListener('click', () => {
      const index = order.indexOf(card);
      if (index === -1) order.push(card);
      else order.splice(index, 1);
      render();
    });
  }

  reset.addEventListener('click', () => {
    order.length = 0;
    render();
    cards[0].focus({preventScroll:true});
  });

  exercise.addEventListener('keydown', event => {
    if (event.target.closest('button') && (event.key === 'Enter' || event.key === ' ')) {
      event.stopPropagation();
    }
  });
})();
