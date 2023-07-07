import { CamelCasedPropertiesDeep } from 'type-fest';

export interface Tag_Raw {
  header: string;
  seeds: Seed[];
  select_min: number;
  select_max: number;
  section_type: string;
}

export interface Seed {
  id: number;
  name: string;
}

export type Tag = CamelCasedPropertiesDeep<Tag_Raw>;
