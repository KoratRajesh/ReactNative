import {
  BackWithShaftIcon,
  BaseButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import { useKeyboardInsets } from '@hooks';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import TextArea from '../../../UserProfileEdit/components/TextArea';
import styles from './styles';
import type { Props } from './types';

const OtherReasonsSheet = ({ onPressBack, onPressSubmit }: Props) => {
  const [reason, setReason] = useState('');
  const { height } = useKeyboardInsets();
  const animatedPaddingStyle = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, height.value),
  }));

  const focusHandler = () => {
    // Manual padding handles shifting
  };

  const blurHandler = () => {
    // Manual padding handles shifting
  };

  return (
    <Animated.View style={[styles.bottomSheetWrapper, animatedPaddingStyle]}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          size="sm"
          onPress={onPressBack}
        />
        <StyledText variant="h4">Other reason</StyledText>
      </View>
      <TextArea
        autoFocus
        placeholder="Specify the reason for cancellation..."
        onBlur={blurHandler}
        onChangeText={setReason}
        onFocus={focusHandler}
      />
      <BaseButton
        isDisabled={!reason}
        label="Cancel Subscription"
        onPress={() => onPressSubmit(reason)}
      />
    </Animated.View>
  );
};

export default OtherReasonsSheet;
