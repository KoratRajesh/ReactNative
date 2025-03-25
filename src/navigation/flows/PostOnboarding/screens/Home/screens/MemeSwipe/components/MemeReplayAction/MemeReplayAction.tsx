import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { ReplayIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { useVariableValue } from '@devcycle/react-native-client-sdk';

const MemeReplayAction = ({ onReplayPress }: Props) => {
  const showBlackBgShare = useVariableValue('show-black-bg-share', false);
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
