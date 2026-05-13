import {
  BackWithShaftIcon,
  BaseButton,
  StyledText,
  TopNavIconButton,
} from '@components';

import TextArea from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/TextArea';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
// import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useState } from 'react';

const AIMessageFeedbackBottomSheet = ({ onClose }) => {
  const [feedback, setFeedback] = useState<string>('');
  const isFeedbackEmpty = feedback.length === 0;
  const saveFeedbackAndCloseSheet = () => {
    // onClose();
    onClose(feedback);
  };

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  // const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    // shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    // shouldHandleKeyboardEvents.value = false;
  };

  return (
    <View style={styles.bottomSheet}>
      <View style={styles.bottomSheetContent}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            alignContent: 'flex-start',
            justifyContent: 'flex-start',
            gap: 12,
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon />}
            size="md"
            onPress={saveFeedbackAndCloseSheet}
          />
          <StyledText
            variant="h4"
            style={{
              textAlign: 'left',
              color: colors.typography.vampireBlack,
            }}
          >
            Your feedback
          </StyledText>
        </View>
        <View style={styles.bottomSheetBodyWrapper}>
          <TextArea
            autoFocus
            blurOnSubmit={false}
            defaultValue={''}
            isSingleLine={false}
            label=""
            maxLength={200}
            placeholder="Feel free to add specific details"
            placeholderTextColor={colors.typography.tDisabled}
            onBlur={blurHandler}
            onChangeText={setFeedback}
            onFocus={focusHandler}
          />
        </View>
      </View>

      <View style={styles.bottomSheetFooter}>
        <BaseButton
          isDisabled={isFeedbackEmpty}
          isLoading={false}
          label="Submit"
          size="sm"
          onPress={saveFeedbackAndCloseSheet}
        />
      </View>
    </View>
  );
};

export default AIMessageFeedbackBottomSheet;
