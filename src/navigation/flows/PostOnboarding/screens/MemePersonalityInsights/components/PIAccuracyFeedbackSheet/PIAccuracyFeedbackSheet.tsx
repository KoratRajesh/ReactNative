import {
  BackWithShaftIcon,
  BaseButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Keyboard, Platform, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors, dimensions } from '@foundation';
import { useKeyboardInsets } from '@hooks';
import { useEffect, useRef, useState } from 'react';
import TextArea from '../TextArea';
import styles from './styles';
import type { Props } from './types';
import { KeyboardAdjustableFrame } from '../../../ChatMessages/components';
import { TextInput } from 'react-native-gesture-handler';

const FEEDBACK_MAX_LENGTH: number = 200;
// Constants.expoConfig?.extra?.userPromptAnswerMaxLength;
const FEEDBACK_MIN_LENGTH: number = 3;

const PIAccuracyFeedbackSheet = ({
  onSubmit,
  isLoading,
  title,
  showSubtitle = true,
  placeholder,
  baseButtonLabel,
  titleVariant = 'h3',
  onBackPress,
}: Props) => {
  const [feedback, setFeedback] = useState<string>('');
  const isFeedbackBelowTen = feedback.trim().length < FEEDBACK_MIN_LENGTH;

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

  const saveFeedbackAndCloseSheet = () => {
    Keyboard.dismiss();
    onSubmit(feedback);
  };
  const textInputRef = useRef<TextInput | null>(null);
  useEffect(() => {
    setTimeout(() => {
      textInputRef.current?.focus();
    }, 1000);
  }, []);
  const feedbackUi = (
    <Animated.View style={[styles.bottomSheet, animatedPaddingStyle]}>
      <View style={styles.bottomSheetContent}>
        <View style={styles.headerWrap}>
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              gap: dimensions[1],
            }}
          >
            {!!onBackPress && (
              <TopNavIconButton
                icon={<BackWithShaftIcon size={dimensions[4]} />}
                size="md"
                onPress={onBackPress}
              />
            )}
            <StyledText variant={titleVariant}>
              {title ?? 'Your feedback matters'}
            </StyledText>
          </View>
          {showSubtitle ? (
            <StyledText style={styles.infoText} variant="b2-m">
              It seems the personality insights aren’t very accurate. Let us
              know how we can improve.
            </StyledText>
          ) : null}
        </View>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextArea
            ref={textInputRef}
            multiline
            blurOnSubmit={false}
            maxLength={FEEDBACK_MAX_LENGTH}
            numberOfLines={3}
            placeholder={placeholder || 'Write your feedback..'}
            placeholderTextColor={colors.typography.tDisabled}
            onBlur={blurHandler}
            onChangeText={setFeedback}
            onFocus={focusHandler}
          />
        </View>
      </View>
      <View style={styles.bottomSheetFooter}>
        <BaseButton
          isDisabled={isLoading || isFeedbackBelowTen}
          isLoading={isLoading}
          label={baseButtonLabel || 'Submit'}
          onPress={saveFeedbackAndCloseSheet}
        />
      </View>
    </Animated.View>
  );
  const isIos18Above =
    Platform.OS === 'ios' && parseInt(Platform.Version as string, 10) > 18;

  return isIos18Above ? (
    <KeyboardAdjustableFrame keyboardGap={8}>
      {feedbackUi}
    </KeyboardAdjustableFrame>
  ) : (
    feedbackUi
  );
};

export default PIAccuracyFeedbackSheet;
