import {
  BackWithShaftIcon,
  PrimaryButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useRatingReviewMutation } from '@hooks';
import { useState } from 'react';
import { View } from 'react-native';
import TextArea from '../../screens/UserProfile/screens/UserProfileEdit/components/TextArea';
import Toast from 'react-native-toast-message';

const RatingReviewAnswerContent = ({
  onPressBack,
  reason,
}: {
  onPressBack: (boolean) => void;
  reason: string;
}) => {
  const [answer, setAnswer] = useState('');

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const handleTextChange = (text: string) => {
    setAnswer(text);
  };

  const onSubmit = () => {
    mutate({
      reasonMoreText: answer,
      status: 'NO',
      reason: reason,
    });
    Toast.show({
      type: 'successToast',
      text1: 'Feedback received! we’re on it.',
    });
    onPressBack(true);
  };

  const { mutate } = useRatingReviewMutation({});

  return (
    <View
      style={{
        padding: 16,
        gap: dimensions[3],
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: dimensions[3],
        }}
      >
        <TopNavIconButton
          icon={<BackWithShaftIcon />}
          onPress={() => onPressBack(false)}
        />
        <StyledText variant="h3">{`Your feedback matters`}</StyledText>
      </View>
      <TextArea
        autoFocus
        multiline
        blurOnSubmit={false}
        numberOfLines={3}
        placeholder={`Help us to improve`}
        placeholderTextColor={colors.typography.onyx}
        onBlur={blurHandler}
        onChangeText={handleTextChange}
        onFocus={focusHandler}
      />
      <View
        style={{
          width: '100%',
        }}
      >
        <PrimaryButton
          isDisabled={answer.length === 0}
          label="Submit"
          onPress={onSubmit}
        />
      </View>
    </View>
  );
};

export default RatingReviewAnswerContent;
