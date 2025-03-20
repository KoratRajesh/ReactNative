import { BaseButton, TextInput } from '@components';
import { View } from 'react-native';
import { Props } from './types';
import { useCallback, useState } from 'react';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import Toast from 'react-native-toast-message';

const BlockerEmailSheet = ({ onSave, email: defaultValue }: Props) => {
  const [email, setEmail] = useState(defaultValue);

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const onPress = () => {
    const emailMatch = isEmailMatch(email);
    if (!emailMatch || email.length === 0) {
      Toast.show({
        type: 'warningToast',
        text1: 'Please enter a valid email address',
      });
      return;
    }
    onSave(email);
  };

  const isEmailMatch = useCallback((email: string) => {
    const emailRegex = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z|a-z]{2,}\b/gi;
    return emailRegex.test(email);
  }, []);

  return (
    <View style={{ gap: 16, paddingHorizontal: 20 }}>
      {/* <StyledText variant="h4">Add your gmail</StyledText> */}
      <View style={{ width: '100%' }}>
        <TextInput
          autoFocus
          defaultValue={defaultValue}
          keyboardType="email-address"
          placeholder="Add your email ID"
          onBlur={blurHandler}
          onChangeText={setEmail}
          onFocus={focusHandler}
        />
      </View>
      <View style={{ marginLeft: 'auto' }}>
        <BaseButton
          isDisabled={email.length < 3}
          label="save"
          size="sm"
          onPress={onPress}
        />
      </View>
    </View>
  );
};

export default BlockerEmailSheet;
