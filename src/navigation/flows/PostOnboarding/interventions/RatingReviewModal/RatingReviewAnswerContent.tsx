import {
  BackWithShaftIcon,
  BaseButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useRatingReviewMutation } from '@hooks';
import { useState } from 'react';
import { View } from 'react-native';
import TextArea from '../../screens/UserProfile/screens/UserProfileEdit/components/TextArea';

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
        <StyledText variant="h4">{`What didn't work for you?`}</StyledText>
      </View>
      <TextArea
        autoFocus
        multiline
        blurOnSubmit={false}
        numberOfLines={3}
        placeholder={`Help us improve`}
        onBlur={blurHandler}
        onChangeText={handleTextChange}
        onFocus={focusHandler}
      />
      <View
        style={{
          width: '100%',
        }}
      >
        <BaseButton
          isDisabled={answer.length === 0}
          label="Submit"
          size="lg"
          onPress={onSubmit}
        />
      </View>
    </View>
  );
};

export default RatingReviewAnswerContent;
