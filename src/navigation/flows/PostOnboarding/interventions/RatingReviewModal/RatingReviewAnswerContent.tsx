import {
  BackWithShaftIcon,
  PrimaryButton,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useRatingReviewMutation } from '@hooks';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import TextArea from '../../screens/UserProfile/screens/UserProfileEdit/components/TextArea';
import Toast from 'react-native-toast-message';
import { Keyboard } from 'react-native';
const RatingReviewAnswerContent = ({
  onPressBack,
  reason,
}: {
  onPressBack: (boolean) => void;
  reason: string;
}) => {
  const [answer, setAnswer] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const handleTextChange = (text: string) => {
    setAnswer(text);
  };
  useEffect(() => {
    const keyboardShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const keyboardHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, []);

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
  console.log('>>keyboardHeight', keyboardHeight);
  const textAreaRef = useRef<TextArea>(null);
  useEffect(() => {
    setTimeout(() => {
      textAreaRef.current?.focus();
    }, 500);
  }, []);
  return (
    <View
      style={{
        padding: 16,
        gap: dimensions[3],
        marginBottom: keyboardHeight + dimensions[3],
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
        ref={textAreaRef}
        multiline
        blurOnSubmit={false}
        numberOfLines={3}
        placeholder={`Help us to improve`}
        placeholderTextColor={colors.typography.onyx}
        onChangeText={handleTextChange}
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
