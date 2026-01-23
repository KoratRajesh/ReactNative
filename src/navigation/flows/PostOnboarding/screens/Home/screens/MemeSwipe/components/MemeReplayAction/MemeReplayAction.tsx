import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import { Props } from './types';
import { ReplayIcon } from '@components';
import styles from './styles';

const MemeReplayAction = ({ onReplayPress }: Props) => {
  const showBlackBgShare = false;
  const blackBgStyles = showBlackBgShare
    ? { backgroundColor: colors.common.black }
    : null;

  return (
    <View style={styles.actionBar}>
      <Pressable
        style={[styles.buttonWrapper, blackBgStyles]}
        onPress={onReplayPress}
      >
        <ReplayIcon color={colors.common.white} size={dimensions[5]} />
      </Pressable>
    </View>
  );
};

export default MemeReplayAction;
