(() => {
  const game = document.querySelector('#giai-ma');
  if (!game || location.search.includes('print-pdf')) return;

  const keywords = ['Đại diện', 'Kiểm soát', 'Hiến pháp', 'Trực tiếp', 'Giám sát', 'Giải trình'];
  const questions = [
    {
      answer: 'Trực tiếp',
      clues: [
        'Các hộ dân tự mình tham gia bàn bạc.',
        'Cộng đồng quyết định chủ trương và mức đóng góp theo luật.',
        'Người dân thực hiện quyền làm chủ ngay trong cuộc họp.'
      ],
      explanation: 'Các hộ dân tự mình bàn và quyết định phần việc thuộc thẩm quyền của cộng đồng.'
    },
    {
      answer: 'Đại diện',
      clues: [
        'Cử tri bầu đại biểu.',
        'Quốc hội và Hội đồng nhân dân là các cơ quan đại diện.',
        'Người dân thực hiện quyền làm chủ thông qua những người được bầu.'
      ],
      explanation: 'Bầu đại biểu Quốc hội và Hội đồng nhân dân là một cách thực hiện dân chủ đại diện.'
    },
    {
      answer: 'Hiến pháp',
      clues: [
        'Là luật cơ bản của nước ta.',
        'Điều 2 xác định quyền lực nhà nước thuộc về Nhân dân.',
        'Điều 6 ghi nhận dân chủ trực tiếp và dân chủ đại diện.'
      ],
      explanation: 'Điều 2 và Điều 6 Hiến pháp quy định chủ thể và hình thức thực hiện quyền lực nhà nước.'
    },
    {
      answer: 'Giám sát',
      clues: [
        'Có thể diễn ra ngay trong quá trình thi công.',
        'Người dân theo dõi việc thực hiện và phản ánh bất cập.',
        'Báo cáo Sơn Hạ ghi nhận hoạt động này tại 5 công trình.'
      ],
      explanation: 'Giám sát giúp cộng đồng theo dõi công trình và kiến nghị khi phát hiện vấn đề.'
    },
    {
      answer: 'Kiểm soát',
      clues: [
        'Gắn với việc thực hiện quyền lập pháp, hành pháp và tư pháp.',
        'Điều 2 khoản 3 đặt nguyên tắc này bên cạnh phân công và phối hợp.',
        'Đại biểu Quốc hội chất vấn thành viên Chính phủ là một ví dụ.'
      ],
      explanation: 'Chất vấn là một cách kiểm soát quyền lực và yêu cầu người có trách nhiệm giải trình.'
    },
  ];
  const intro = game.querySelector('[data-game-screen="intro"]');
  const round = game.querySelector('[data-game-screen="round"]');
  const finish = game.querySelector('[data-game-screen="finish"]');
  const count = game.querySelector('[data-game-count]');
  const clues = game.querySelector('[data-game-clues]');
  const options = game.querySelector('[data-game-options]');
  const feedback = game.querySelector('[data-game-feedback]');
  const next = game.querySelector('[data-game-action="next"]');
  const start = intro.querySelector('[data-game-action="start"]');
  let position = 0;
  let score = 0;
  let answered = false;

  function show(screen) {
    for (const panel of [intro, round, finish]) panel.hidden = panel !== screen;
  }

  function renderQuestion() {
    const question = questions[position];
    answered = false;
    count.textContent = 'Câu ' + (position + 1) + '/' + questions.length;
    clues.replaceChildren(...question.clues.map((text, index) => {
      const clue = document.createElement('li');
      const label = document.createElement('span');
      const copy = document.createElement('p');
      label.textContent = 'Manh mối ' + (index + 1);
      copy.textContent = text;
      clue.append(label, copy);
      return clue;
    }));
    options.replaceChildren(...keywords.map((word, index) => {
      const button = document.createElement('button');
      const shortcut = document.createElement('span');
      button.type = 'button';
      button.className = 'game-option';
      button.dataset.gameAnswer = word;
      shortcut.setAttribute('aria-hidden', 'true');
      shortcut.textContent = index + 1;
      button.append(shortcut, word);
      return button;
    }));
    feedback.textContent = '';
    next.hidden = true;
    show(round);
    round.querySelector('h2').focus({preventScroll:true});
  }

  function select(button) {
    if (answered) return;
    answered = true;
    const question = questions[position];
    const correct = button.dataset.gameAnswer === question.answer;
    if (correct) score++;
    else button.classList.add('is-incorrect');
    for (const option of options.children) {
      option.disabled = true;
      if (option.dataset.gameAnswer === question.answer) option.classList.add('is-correct');
    }
    const result = document.createElement('strong');
    result.textContent = (correct ? 'Chính xác. ' : 'Đáp án là ') + question.answer + '. ';
    feedback.replaceChildren(result, question.explanation);
    next.textContent = position + 1 === questions.length ? 'Xem kết quả' : 'Câu tiếp theo';
    next.hidden = false;
    next.focus({preventScroll:true});
  }

  game.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.gameAnswer) {
      select(button);
    } else if (button.dataset.gameAction === 'start') {
      position = 0;
      score = 0;
      renderQuestion();
    } else if (button.dataset.gameAction === 'next' && answered) {
      position++;
      if (position < questions.length) {
        renderQuestion();
      } else {
        finish.querySelector('[data-game-score]').textContent =
          'Cả lớp trả lời đúng ' + score + '/' + questions.length + ' câu.';
        show(finish);
        finish.querySelector('h2').focus({preventScroll:true});
      }
    } else if (button.dataset.gameAction === 'intro') {
      show(intro);
      start.focus({preventScroll:true});
    }
  });

  game.addEventListener('keydown', event => {
    if (event.target.closest('button') && ['Enter', ' '].includes(event.key)) event.stopPropagation();
  });
  document.addEventListener('keydown', event => {
    if (window.deck.getCurrentSlide() !== game || window.deck.isOverview() || round.hidden || answered ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat ||
        event.target.closest('input, textarea, [contenteditable]') || !/^[1-6]$/.test(event.key)) return;
    event.preventDefault();
    select(options.children[Number(event.key) - 1]);
  });
})();
