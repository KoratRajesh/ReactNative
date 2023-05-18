import { ActivityIndicator, View } from 'react-native';
import { useRef, useState } from 'react';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import {
  BackIcon,
  BaseButton,
  DeleteIcon,
  DescriptionInput,
  IconButton,
  Show,
  StyledText,
} from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';

const FeedbackBottomSheetContent = ({ onBackPress, onSubmit }: Props) => {
  const manualFeedbackRef = useRef('');
  const [isDisabled, setIsDisabled] = useState(true);

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const changeFeedbackText = (text: string) => {
    manualFeedbackRef.current = text;
    if (manualFeedbackRef.current.length > 0) {
      setIsDisabled(false);
    } else if (!isDisabled) {
      setIsDisabled(true);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);
  const submitHandler = async () => {
    setIsDeleting(true);
    try {
      await onSubmit(manualFeedbackRef.current);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <IconButton
          icon={<BackIcon size={dimensions[3]} />}
          size="sm"
          onPress={onBackPress}
        />
        <StyledText variant="h4">Why are you deleting your account?</StyledText>
        <View style={styles.headerRightFallback} />
      </View>

      <View style={styles.contentWrapper}>
        <StyledText style={styles.subtextContent} variant="b2-m">
          Your feedback will help us improve the product
        </StyledText>
        <DescriptionInput
          hasIcon={false}
          placeholder="Say Something"
          onBlur={blurHandler}
          onChangeText={changeFeedbackText}
          onFocus={focusHandler}
        />
      </View>

      <BaseButton
        backgroundColor={colors.flashWhite}
        contentColor={colors.cinnabarRed}
        disabledBackgroundColor={colors.flashWhiteExtraLight}
        isDisabled={isDisabled}
        label="Delete my account"
        pressedBackgroundColor={colors.flashWhiteLight}
        icon={
          <Show fallback={<ActivityIndicator />} when={!isDeleting}>
            <DeleteIcon
              color={isDisabled ? colors.dGray : colors.cinnabarRed}
              fillColor={colors.transparent}
              size={dimensions[4]}
            />
          </Show>
        }
        onPress={submitHandler}
      />
    </View>
  );
};

export default FeedbackBottomSheetContent;
