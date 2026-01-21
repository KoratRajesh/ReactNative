import { PrimaryButton, StyledText, TextInput } from '@components';
import { Keyboard, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useState } from 'react';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

const MAX_LENGTH: number = 30;
const MIN_LENGTH: number = 3;

const AddYourOwnInterest = ({ onPressSave }: Props) => {
  const [interest, setInterest] = useState<string>('');
  const isInterestBelowRange = interest.trim().length < MIN_LENGTH;

  //   useEffect(() => {
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.,
  //       eventName: 'sheet appear',
  //     });
  //   }, []);

  const onPress = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.,
    //   eventName: 'save',
    //   properties: { from },
    // });
    Keyboard.dismiss();
    onPressSave(interest.trim());
  };

  const onChangeText = (text: string) => {
    // Prevent double spaces by replacing multiple consecutive spaces with a single space
    const sanitizedText = text.replace(/  +/g, ' ');
    setInterest(sanitizedText);
  };

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Add your own interest</StyledText>
      <View style={styles.insideContent}>
        <TextInput
          autoFocus
          maxLength={MAX_LENGTH}
          numberOfLines={1}
          placeholder={'window Shopping '}
          value={interest}
          onBlur={blurHandler}
          onChangeText={onChangeText}
          onFocus={focusHandler}
        />
      </View>
      <View style={styles.buttonContainer}>
        <PrimaryButton
          borderWidth={0}
          isDisabled={isInterestBelowRange} //isLoading || isInterestBelowRange
          label={'save'}
          size="md"
          onPress={onPress}
        />
      </View>
    </View>
  );
};

export default AddYourOwnInterest;
