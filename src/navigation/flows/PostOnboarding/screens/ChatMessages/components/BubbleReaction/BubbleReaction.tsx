import { View } from 'react-native';

import { HeartIcon } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

const BubbleReaction = () => {
  return (
    <View style={styles.wrapper}>
      <HeartIcon isFilled color={colors.vampireBlack} size={dimensions[2.5]} />
    </View>
  );
};

export default BubbleReaction;
