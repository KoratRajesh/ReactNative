import {
  BackWithShaftIcon,
  BaseButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Keyboard, View } from 'react-native';

import { colors, dimensions } from '@foundation';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useState } from 'react';
import TextArea from '../TextArea';
import styles from './styles';
import type { Props } from './types';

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

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const saveFeedbackAndCloseSheet = () => {
    Keyboard.dismiss();
    onSubmit(feedback);
  };

  return (
    <View style={styles.bottomSheet}>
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
            autoFocus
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
    </View>
  );
};

export default PIAccuracyFeedbackSheet;
