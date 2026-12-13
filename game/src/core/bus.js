// A tiny event bus: combat logic announces what happened (damage, wax, honey, deaths) and the
// presentation layer (numbers, particles, sounds, shake) listens without the rules knowing about it.

export function makeBus() {
  const handlers = new Map();
  return {
    on(type, fn) {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type).push(fn);
    },
    emit(type, payload) {
      const list = handlers.get(type);
      if (list) for (const fn of list) fn(payload);
      const any = handlers.get('*');
      if (any) for (const fn of any) fn(type, payload);
    },
    clear() {
      handlers.clear();
    },
  };
}
