import { MatchRaw } from '@api/v3/matches/types';
import { CamelCasedPropertiesDeep } from 'type-fest';
export type MatchProfile = CamelCasedPropertiesDeep<MatchRaw>;

export type Props = {
  item: MatchProfile;
};
