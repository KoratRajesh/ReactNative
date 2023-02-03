export const EXTRA_PROFILE_SECTIONS = [
  'PHOTOS',
  'MEMES',
  'PROMPT',
  'SCHOOL',
  'WORK',
  'MUSIC',
  'TV_SHOWS',
] as const;

export type ExtraProfileSection = typeof EXTRA_PROFILE_SECTIONS[number];
