export interface Tag_Raw {
  header: string;
  seeds: Seed_Raw[];
  select_min: number;
  select_max: number;
  section_type: string;
}

export interface Seed_Raw {
  id: number;
  name: string;
}

export type Seed = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
  isSelected: boolean;
};

export type Tag = {
  header: string;
  seeds: Seed[];
  selectMin: number;
  selectMax: number;
  sectionType: string;
};
