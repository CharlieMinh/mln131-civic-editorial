(() => {
  const exercise = document.querySelector('#on-tap');
  const cards = [...exercise.querySelectorAll('.exercise-card')];
  const reset = exercise.querySelector('.exercise-reset');
  const submit = exercise.querySelector('.exercise-submit');
  const solution = [...document.querySelectorAll('#doi-chieu [data-exercise-step]')]
    .map(step => step.dataset.exerciseStep);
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
    submit.disabled = order.length !== cards.length;
    delete status.dataset.result;
    status.textContent = order.length === cards.length
      ? 'Đủ 4 thẻ. Có thể chốt đáp án.'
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

  submit.addEventListener('click', () => {
    const correct = order.every((card, index) => card.dataset.exerciseStep === solution[index]);
    status.dataset.result = correct ? 'correct' : 'incorrect';
    status.textContent = correct ? 'Đúng thứ tự!' : 'Chưa đúng thứ tự.';
  });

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
