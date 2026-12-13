// What the practice remembers on this browser, apart from Akita's own keys.
const keys = { done: 'computer-workshop:challenges', lock: 'computer-workshop:lock' };

export function createStore(storage) {
  const read = key => {
    try { return storage?.getItem(key) ?? null; } catch { return null; }
  };
  const write = (key, value) => {
    try { storage?.setItem(key, value); } catch { /* Keep it for this visit only. */ }
  };
  let done;
  try {
    const saved = JSON.parse(read(keys.done));
    done = new Set(Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : []);
  } catch {
    done = new Set();
  }
  let locked = read(keys.lock) === 'on';
  return {
    isDone: id => done.has(id),
    complete(id) {
      done.add(id);
      write(keys.done, JSON.stringify([...done]));
    },
    get locked() { return locked; },
    set locked(value) {
      locked = Boolean(value);
      write(keys.lock, locked ? 'on' : 'off');
    }
  };
}
