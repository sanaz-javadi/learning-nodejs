// A tiny in-memory event log for learning. It is not a production logging system.
let events = [];
const listeners = new Set();

export function addLog(message) {
  events = [...events, `[${new Date().toLocaleTimeString()}] ${message}`].slice(-30);
  listeners.forEach((listener) => listener(events));
}

export function getLogs() {
  return events;
}

export function subscribeToLogs(listener) {
  listeners.add(listener);
  listener(events);
  return () => listeners.delete(listener);
}
