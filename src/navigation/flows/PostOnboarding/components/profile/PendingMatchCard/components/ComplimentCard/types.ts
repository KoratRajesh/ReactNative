import { Compliment } from '@types';
import { SharedValue } from 'react-native-reanimated';

export type Props = {
  compliment: Compliment;
  contentOpacity: SharedValue<number>;
};
