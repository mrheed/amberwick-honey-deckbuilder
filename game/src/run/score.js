// The run's score, as a formula the end screen prints line by line.

export function scoreBreakdown(run) {
  const s = run.stats;
  const lines = [
    { label: 'Floors climbed', count: s.floors, each: 10 },
    { label: 'Foes defeated', count: s.kills, each: 4 },
    { label: 'Elites slain', count: s.elites, each: 30 },
    { label: 'Bosses slain', count: s.bosses, each: 120 },
    { label: 'Honey banked', count: s.honeyMade, each: 0.5 },
    { label: 'Honey spent', count: s.honeySpent, each: 0.5 },
    { label: 'Pollen earned', count: s.pollenEarned, each: 0.2 },
  ];
  if (run.result === 'victory') lines.push({ label: 'Victory, HP left', count: run.hp, each: 5 });
  for (const l of lines) l.points = Math.round(l.count * l.each);
  const total = lines.reduce((sum, l) => sum + l.points, 0);
  return { lines, total };
}
