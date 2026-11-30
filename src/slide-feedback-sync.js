(() => {
  if (location.search.includes('print-pdf')) return;

  const endpoint = 'https://mln131-slide-notes.vercel.app/api/notes';
  const keyFormat = /^[A-Za-z0-9_-]{43}$/;
  const sessionKey = 'mln131:notes-room';
  const roomLink = location.hash.match(/^#phong=([A-Za-z0-9_-]{43})(?:&slide=([a-z-]+))?$/);
  let key = roomLink?.[1];
  try {
    if (key) sessionStorage.setItem(sessionKey, key);
    else key = sessionStorage.getItem(sessionKey);
  } catch {
    // The room link works in memory when browser storage is unavailable.
  }
  if (!keyFormat.test(key ?? '')) return;
  if (roomLink) history.replaceState(null, '', `${location.pathname}${location.search}#/${roomLink[2] ?? 'bia'}`);

  window.connectSlideFeedback = function connectSlideFeedback(onChange) {
    const draftsKey = `mln131:notes-drafts:${key.slice(0, 12)}`;
    const empty = { text: '', revision: null };
    const drafts = new Map();
    const saving = new Set();
    const conflicts = new Set();
    let notes = {};
    let ready = false;
    let denied = false;
    let offline = false;
    let visible = false;
    let reading = false;
    let writes = 0;
    let timer;
    let pollTimer;

    try {
      for (const [id, draft] of JSON.parse(sessionStorage.getItem(draftsKey) ?? '[]')) drafts.set(id, draft);
    } catch {
      // Unreadable session data does not change shared notes.
    }

    function saveDrafts() {
      try { sessionStorage.setItem(draftsKey, JSON.stringify([...drafts])); } catch { /* Keep drafts in this tab. */ }
    }

    function request(method, data) {
      return fetch(endpoint, {
        method,
        headers: { Authorization: `Bearer ${key}`, ...(data && { 'Content-Type': 'application/json' }) },
        body: data && JSON.stringify(data),
        cache: 'no-store',
        signal: AbortSignal.timeout(8000)
      });
    }

    async function refresh() {
      if (reading || denied || saving.size) return;
      reading = true;
      const before = writes;
      try {
        const response = await request('GET');
        if (response.status === 401) denied = true;
        if (!response.ok) throw new Error('Could not load shared notes');
        const incoming = await response.json();
        if (before !== writes) return;
        notes = incoming;
        ready = true;
        offline = false;
      } catch {
        offline = true;
      } finally {
        reading = false;
        onChange();
      }
    }

    async function persist(id, draft) {
      saving.add(id);
      writes++;
      try {
        const response = await request('PUT', { slide: id, ...draft });
        if (response.status === 401) denied = true;
        if (!response.ok && response.status !== 409) throw new Error('Could not save shared notes');
        const note = await response.json();
        notes[id] = note;
        if (response.status === 409) {
          conflicts.add(id);
        } else if (drafts.get(id) === draft) {
          drafts.delete(id);
        } else {
          drafts.get(id).revision = note.revision;
        }
        offline = false;
        saveDrafts();
      } catch {
        offline = true;
      } finally {
        saving.delete(id);
        writes++;
        onChange();
        if (!offline && drafts.has(id) && !conflicts.has(id)) queueSave();
      }
    }

    function flush() {
      if (!ready || denied) return;
      for (const [id, draft] of drafts) {
        if (!saving.has(id) && !conflicts.has(id)) void persist(id, draft);
      }
    }

    function queueSave() {
      if (timer) return;
      timer = setTimeout(() => {
        timer = undefined;
        flush();
      }, 550);
    }

    async function sync() {
      if (!visible || document.hidden || denied) return;
      await refresh();
      if (!offline) flush();
    }

    document.addEventListener('visibilitychange', () => void sync());
    window.addEventListener('online', () => void sync());

    return {
      show(open) {
        if (visible === open) return;
        visible = open;
        if (open) {
          void sync();
          pollTimer = setInterval(() => void sync(), 1800);
        } else {
          clearInterval(pollTimer);
        }
      },
      text(id) { return drafts.get(id)?.text ?? notes[id]?.text ?? ''; },
      canEdit() { return ready && !denied; },
      hasConflict(id) { return conflicts.has(id); },
      update(id, text) {
        const previous = drafts.get(id);
        const revision = previous ? previous.revision : notes[id]?.revision ?? null;
        drafts.set(id, { text, revision });
        saveDrafts();
        onChange();
        queueSave();
      },
      merge(id) {
        const remote = notes[id] ?? empty;
        const draft = drafts.get(id);
        if (!draft || !conflicts.has(id)) return;
        const merged = [remote.text, draft.text].filter(Boolean).join('\n\n—\n\n');
        if (merged.length > 10000) return;
        conflicts.delete(id);
        drafts.set(id, { text: merged, revision: remote.revision });
        saveDrafts();
        onChange();
        queueSave();
      },
      status(id) {
        if (denied) return 'Liên kết phòng không còn hợp lệ.';
        if (conflicts.has(id)) return 'Hai thiết bị đã sửa cùng lúc. Bạn có thể ghép hai bản. Giới hạn mỗi ghi chú là 10.000 ký tự.';
        if (offline) return 'Đang mất kết nối. Bản đang sửa sẽ được gửi lại khi kết nối trở về.';
        if (!ready) return 'Đang kết nối ghi chú chung…';
        if (drafts.size) return 'Đang lưu ghi chú chung…';
        return 'Ghi chú chung đã đồng bộ.';
      },
      link(id) {
        return `${location.origin}${location.pathname}?ghi-chu=1#phong=${key}&slide=${id}`;
      }
    };
  };
})();
