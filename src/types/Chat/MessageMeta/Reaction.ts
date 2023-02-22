import type { CamelCasedPropertiesDeep } from 'type-fest';

interface ReactionRaw {
  reacted_at: number;
  reaction: '+1';
  reaction_id: number;
  sender: number;
}

type Reaction = CamelCasedPropertiesDeep<ReactionRaw>;

export type { Reaction, ReactionRaw };
