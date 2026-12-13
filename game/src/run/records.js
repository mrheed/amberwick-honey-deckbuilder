// Best climbs, kept in the browser's localStorage: the title shows your best floor and score,
// the end screen marks a new record. Fails quietly where storage is blocked.
const KEY = 'amberwick.records.v1';

export function loadRecords() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : null;
    return data && typeof data === 'object' ? data : { runs: 0, wins: 0, bestFloor: 0, bestScore: 0 };
  } catch {
    return { runs: 0, wins: 0, bestFloor: 0, bestScore: 0 };
  }
}

/** Record a finished run; returns { record, isBest }. */
export function saveRun(run, score) {
  const rec = loadRecords();
  rec.runs += 1;
  if (run.result === 'victory') rec.wins += 1;
  const isBest = score > rec.bestScore;
  rec.bestFloor = Math.max(rec.bestFloor, run.stats.floors);
  rec.bestScore = Math.max(rec.bestScore, score);
  try {
    localStorage.setItem(KEY, JSON.stringify(rec));
  } catch {
    // storage blocked: the run still ends normally
  }
  return { record: rec, isBest };
}
