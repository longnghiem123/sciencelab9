// ScienceLab 9 – Persistent Local Storage Manager
window.ScienceLab = window.ScienceLab || {};

ScienceLab.storage = (function () {
  const KEYS = {
    notebook: 'sciencelab9_notebook_v1',
    challenges: 'sciencelab9_challenges_v1',
    recent: 'sciencelab9_recent_v1',
    quiz: 'sciencelab9_quiz_v1'
  };

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function getNotebookEntries() {
    return safeRead(KEYS.notebook, []);
  }

  function addNotebookEntry(entry) {
    const list = getNotebookEntries();
    const record = {
      id: 'exp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
      title: entry.title || 'Thí nghiệm chưa đặt tên',
      subject: entry.subject || 'physics',
      labId: entry.labId || '',
      params: entry.params || {},
      results: entry.results || {},
      note: entry.note || '',
      conclusion: entry.conclusion || ''
    };
    list.unshift(record);
    safeWrite(KEYS.notebook, list);
    ScienceLab.app && ScienceLab.app.updateCounters();
    return record;
  }

  function updateNotebookEntry(id, patch) {
    const list = getNotebookEntries().map((item) => (item.id === id ? { ...item, ...patch } : item));
    safeWrite(KEYS.notebook, list);
    return list;
  }

  function deleteNotebookEntry(id) {
    const list = getNotebookEntries().filter((item) => item.id !== id);
    safeWrite(KEYS.notebook, list);
    ScienceLab.app && ScienceLab.app.updateCounters();
    return list;
  }

  function getChallengeState() {
    return safeRead(KEYS.challenges, { completed: {}, score: 0 });
  }

  function markChallengeCompleted(id, points) {
    const state = getChallengeState();
    if (!state.completed[id]) {
      state.completed[id] = { at: new Date().toISOString(), points: points || 10 };
      state.score = Object.values(state.completed).reduce((s, x) => s + (x.points || 10), 0);
      safeWrite(KEYS.challenges, state);
      ScienceLab.app && ScienceLab.app.updateCounters();
    }
    return state;
  }

  function resetChallenges() {
    safeWrite(KEYS.challenges, { completed: {}, score: 0 });
    ScienceLab.app && ScienceLab.app.updateCounters();
  }

  function getRecentSims() {
    return safeRead(KEYS.recent, []);
  }

  function pushRecentSim(route, sub, title, subject) {
    let list = getRecentSims().filter((r) => !(r.route === route && r.sub === sub));
    list.unshift({ route, sub, title, subject, at: Date.now() });
    list = list.slice(0, 6);
    safeWrite(KEYS.recent, list);
  }

  return {
    getNotebookEntries,
    addNotebookEntry,
    updateNotebookEntry,
    deleteNotebookEntry,
    getChallengeState,
    markChallengeCompleted,
    resetChallenges,
    getRecentSims,
    pushRecentSim
  };
})();
