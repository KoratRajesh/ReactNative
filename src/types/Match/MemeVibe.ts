import type { CamelCasedPropertiesDeep } from 'type-fest';

interface MemeVibeRaw {
  tag_id: number;
  tag_name: string;
}

type MemeVibe = CamelCasedPropertiesDeep<MemeVibeRaw>;

export type { MemeVibe, MemeVibeRaw };
