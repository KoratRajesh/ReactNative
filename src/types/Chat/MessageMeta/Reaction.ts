import type { CamelCasedPropertiesDeep } from 'type-fest';

const ReactionValues = ['+1'] as const;
type ReactionValue = typeof ReactionValues[number];

interface ReactionRaw {
  reacted_at: number;
  reaction: ReactionValue;
  reaction_id: number;
  sender: number;
}

type Reaction = CamelCasedPropertiesDeep<ReactionRaw>;

export { ReactionValues };
export type { Reaction, ReactionValue, ReactionRaw };
