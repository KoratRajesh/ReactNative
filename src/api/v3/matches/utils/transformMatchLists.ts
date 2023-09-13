import { MatchRaw, MatchProfile } from '../types';
import transformSingleMatch from './transformSingleMatch';

const transformMatchLists = (rawList: MatchRaw[]) => {
  const transformedList: MatchProfile[] = [];
  rawList.forEach((rawItem) => {
    transformedList.push(transformSingleMatch(rawItem));
  });
  return transformedList;
};

export default transformMatchLists;
