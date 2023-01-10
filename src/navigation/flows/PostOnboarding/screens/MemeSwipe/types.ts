export const MemeSwipeActions = [
  'SCHMOOZE',
  'SNOOZE',
  'SHARE',
  'BOOKMARK',
] as const;

export type MemeSwipeAction = typeof MemeSwipeActions[number];
