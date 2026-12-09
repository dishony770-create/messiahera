export function getLawProgress(completed: readonly boolean[]) {
  const count = completed.filter(Boolean).length;
  const next = completed.findIndex((done) => !done);
  return { count, next, percent: Math.round((count / completed.length) * 100), allDone: next === -1 };
}

export function toggleLaw(completed: readonly boolean[], index: number) {
  return completed.map((done, i) => i === index ? !done : done);
}