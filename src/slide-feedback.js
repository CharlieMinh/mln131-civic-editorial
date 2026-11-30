(() => {
  if (location.search.includes('print-pdf')) return;

  const deck = window.deck;
  const panel = document.querySelector('#slide-feedback');
  const toggle = document.querySelector('#slide-feedback-toggle');
  const close = document.querySelector('#slide-feedback-close');
  const heading = document.querySelector('#slide-feedback-title');
  const editor = document.querySelector('#slide-feedback-text');
  const status = document.querySelector('#slide-feedback-status');
  const download = document.querySelector('#slide-feedback-export');
  const fileInput = document.querySelector('#slide-feedback-file');
  const share = document.querySelector('#slide-feedback-share');
  const merge = document.querySelector('#slide-feedback-merge');
  const storagePrefix = 'mln131:civic-editorial:slide-feedback:';
  const fileFormat = 'mln131-slide-feedback-v1';
  const separator = '\n\n—\n\n';
  const notes = new Map();
  const pending = new Set();
  let slides;
  let currentId;
  let shared;
  let open = new URLSearchParams(location.search).get('ghi-chu') === '1';
  let storageReadable = true;

  function updateStatus(message) {
    const savedHere = storageReadable && !pending.size;
    const current = shared ? shared.status(currentId) : savedHere
      ? 'Tự lưu trên trình duyệt này.'
      : 'Chưa tự lưu được. Hãy tải ghi chú trước khi đóng trang.';
    const next = [message, current].filter(Boolean).join(' ');
    if (status.textContent !== next) status.textContent = next;
    download.disabled = notes.size === 0;
  }

  function remember(id, text) {
    if (text?.trim()) notes.set(id, text);
    else notes.delete(id);
  }

  function save(id, text) {
    if (shared) {
      shared.update(id, text);
      return;
    }
    remember(id, text);
    try {
      if (notes.has(id)) localStorage.setItem(storagePrefix + id, text);
      else localStorage.removeItem(storagePrefix + id);
      pending.delete(id);
    } catch {
      pending.add(id);
    }
  }

  function showSharedNotes() {
    for (const id of slides) remember(id, shared.text(id));
    const value = shared.text(currentId);
    if (editor.value !== value) editor.value = value;
    editor.disabled = !shared.canEdit();
    fileInput.disabled = !shared.canEdit();
    merge.hidden = !shared.hasConflict(currentId);
    updateStatus();
  }

  function showSlideNote() {
    const slide = deck.getCurrentSlide();
    currentId = slide.id;
    const number = String(deck.getIndices().h + 1).padStart(2, '0');
    const title = slide.getAttribute('aria-label').replace(/<br\s*\/?>/gi, ' ');
    heading.textContent = `Ghi chú · ${number} — ${title}`;
    editor.value = shared ? shared.text(currentId) : notes.get(currentId) ?? '';
    editor.scrollTop = 0;
    if (shared) showSharedNotes();
    else updateStatus();
  }

  function showPanel() {
    if (!slides) return;
    const fullscreen = !!document.fullscreenElement;
    const visible = open && !fullscreen;
    panel.hidden = !visible;
    toggle.disabled = fullscreen;
    toggle.setAttribute('aria-expanded', String(visible));
    document.body.classList.toggle('slide-feedback-open', visible);
    deck.layout();
    shared?.show(visible);
  }

  function initialize() {
    slides = new Set(deck.getSlides().map(slide => slide.id));
    shared = window.connectSlideFeedback?.(showSharedNotes);
    if (shared) {
      share.hidden = false;
      editor.maxLength = 10000;
    } else {
      try {
        for (const id of slides) remember(id, localStorage.getItem(storagePrefix + id));
      } catch {
        storageReadable = false;
      }
    }
    deck.on('slidechanged', showSlideNote);
    new ResizeObserver(() => deck.layout()).observe(document.querySelector('.reveal'));
    showSlideNote();
    showPanel();
  }

  toggle.addEventListener('click', () => {
    open = !open;
    showPanel();
    if (open) editor.focus();
  });
  close.addEventListener('click', () => {
    open = false;
    showPanel();
    toggle.focus();
  });
  document.addEventListener('fullscreenchange', showPanel);

  share.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shared.link(currentId));
      updateStatus('Đã sao chép link phòng.');
    } catch {
      updateStatus('Trình duyệt chưa cho phép sao chép link phòng.');
    }
  });
  merge.addEventListener('click', () => shared.merge(currentId));

  editor.addEventListener('input', () => {
    save(currentId, editor.value);
    updateStatus();
  });

  window.addEventListener('storage', event => {
    if (shared || !event.key?.startsWith(storagePrefix)) return;
    const id = event.key.slice(storagePrefix.length);
    if (!slides?.has(id) || pending.has(id)) return;
    remember(id, event.newValue);
    if (id === currentId) showSlideNote();
    else updateStatus();
  });

  download.addEventListener('click', () => {
    const orderedNotes = Object.fromEntries([...slides].filter(id => notes.has(id)).map(id => [id, notes.get(id)]));
    const contents = JSON.stringify({ format: fileFormat, notes: orderedNotes }, null, 2);
    const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'MLN131-ghi-chu-slide.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    updateStatus('Bạn có thể gửi tệp vừa tải cho nhóm.');
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;

    let imported;
    try {
      const data = JSON.parse(await file.text());
      if (data?.format !== fileFormat || !data.notes || Array.isArray(data.notes) || typeof data.notes !== 'object') {
        throw new Error('Invalid slide notes file');
      }
      imported = Object.entries(data.notes).filter(([id, value]) => slides.has(id) && typeof value === 'string' && value.trim());
    } catch {
      updateStatus('Không mở được tệp. Hãy chọn tệp ghi chú xuất từ bộ slide MLN131.');
      return;
    }

    if (!imported.length) {
      updateStatus('Tệp chưa có ghi chú cho bộ slide này.');
      return;
    }

    const merged = [];
    for (const [id, incoming] of imported) {
      const existing = notes.get(id);
      if (existing === incoming || existing?.split(separator).includes(incoming)) continue;
      const text = existing ? existing + separator + incoming : incoming;
      if (shared && text.length > 10000) {
        updateStatus('Tệp có ghi chú vượt giới hạn 10.000 ký tự sau khi ghép.');
        return;
      }
      merged.push([id, text]);
    }
    for (const [id, text] of merged) save(id, text);
    showSlideNote();
    updateStatus(`Đã mở ghi chú cho ${imported.length} slide.`);
  });

  if (deck.isReady()) initialize();
  else deck.on('ready', initialize);
})();
