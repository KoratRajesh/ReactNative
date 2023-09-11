import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchRaw } from '../types';
import transformSingleMatch from './transformSingleMatch';
type MatchProfile = CamelCasedPropertiesDeep<MatchRaw>;

const transformMatchLists = (rawList: MatchRaw[]) => {
  const transformedList: MatchProfile[] = [];
  rawList.forEach((rawItem) => {
    transformedList.push(transformSingleMatch(rawItem));
  });
  return transformedList;
};

export default transformMatchLists;
