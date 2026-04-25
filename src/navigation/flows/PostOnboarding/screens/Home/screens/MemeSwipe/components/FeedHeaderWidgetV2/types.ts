export type FeedWidgetType =
  | 'POKE'
  | 'BOOST'
  | 'SHORTCUT'
  | 'UNDO'
  | 'PEOPLE_FINDER'
  | 'INTEREST'
  | 'RELIGIOUS_BELIEFS'
  | 'INSIGHT'
  | 'FIRST_PROFILE_REC'
  | 'MATCHMAKER';

import { SharedValue } from 'react-native-reanimated';

export type ProductNugdeProps = {
  type: FeedWidgetType;
  user2?: string;
  name?: string;
  photoUrl?: string;
  count?: number;
  descriptionOverride?: string;
  onTimerExpire?: () => void;
  userGender?: string;
  targetGender?: string;
  isStatic?: boolean;
  undoProgress?: SharedValue<number>;
  id?: number | string;
};
