export function uniqueTaskIds(ids: string[]): string[] {
  return [...new Set(ids.filter(Boolean))];
}

export function validatePlanSelection(
  mustTaskId: string | null,
  shouldTaskIds: string[],
) {
  const should = uniqueTaskIds(shouldTaskIds);
  if (should.length > 3) throw new Error("Choose no more than three Should tasks.");
  if (mustTaskId && should.includes(mustTaskId)) {
    throw new Error("A task cannot be both Must and Should.");
  }
  return should;
}
