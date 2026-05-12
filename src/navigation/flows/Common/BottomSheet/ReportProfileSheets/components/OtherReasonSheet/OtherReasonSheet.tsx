import {
  BackWithShaftIcon,
  PrimaryButton,
  ReportIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useKeyboardInsets } from '@hooks';
import TextArea from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/TextArea';
import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import styles from './styles';
import type { Props } from './types';
import { TextInput } from 'react-native-gesture-handler';

const OtherReasonsSheet = ({ onPressBack, onPressSubmit }: Props) => {
  const [reason, setReason] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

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
  const submitHandler = async () => {
    setIsDeleting(true);
    try {
      await onPressSubmit(reason);
    } finally {
      setIsDeleting(false);
    }
  };
  const textInpuRef = React.useRef<TextInput | null>(null);
  React.useEffect(() => {
    setTimeout(() => {
      textInpuRef.current?.focus();
    }, 1000);
  }, []);
  return (
    <Animated.View style={[styles.bottomSheetWrapper, animatedPaddingStyle]}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[3]} />}
          size="sm"
          onPress={onPressBack}
        />
        <StyledText variant="h4">Other reason</StyledText>
      </View>
      <TextArea
        ref={textInpuRef}
        maxLength={180}
        placeholder="Write your reason..."
        placeholderTextColor={colors.typography.tDisabled}
        onBlur={blurHandler}
        onChangeText={setReason}
        onFocus={focusHandler}
      />
      <PrimaryButton
        isDisabled={!reason || isDeleting}
        isLoading={isDeleting}
        label="Report Profile"
        icon={
          <Show fallback={<ActivityIndicator />} when={!isDeleting}>
            <ReportIcon
              fillColor={colors.common.transparent}
              size={dimensions[4]}
              color={
                !reason ? colors.typography.blueDisabled : colors.common.white
              }
            />
          </Show>
        }
        onPress={submitHandler}
      />
    </Animated.View>
  );
};

export default React.memo(OtherReasonsSheet);
