export const EXTRA_PROFILE_SECTIONS = [
  'MEMES',
  'MUSIC',
  'PHOTOS',
  'PROMPT',
  'SCHOOL',
  'WATCHLIST',
  'WORK',
] as const;

export type ExtraProfileSection = typeof EXTRA_PROFILE_SECTIONS[number];
