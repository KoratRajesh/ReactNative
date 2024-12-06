import { BaseButton, StyledText, TextInput } from '@components';
import { View, TextInput as RNTextInput } from 'react-native';
import { Props } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';
import Toast from 'react-native-toast-message';

const BlockerEmailSheet = ({ onSave, email: defaultValue }: Props) => {
  const [email, setEmail] = useState(defaultValue);
  const inputRef = useRef<RNTextInput>(null);

  const onPress = () => {
    const emailMatch = isEmailMatch(email);
    if (!emailMatch && email.length !== 0) {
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

  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current?.focus();
    }, 300);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={{ gap: 16, paddingHorizontal: 20 }}>
      <StyledText variant="h4">Add your gmail</StyledText>
      <View style={{ width: '100%' }}>
        <TextInput
          ref={inputRef}
          defaultValue={defaultValue}
          onChangeText={setEmail}
        />
      </View>
      <View style={{ marginLeft: 'auto' }}>
        <BaseButton
          isDisabled={email.length <= 0}
          label="save"
          size="sm"
          onPress={onPress}
        />
      </View>
    </View>
  );
};

export default BlockerEmailSheet;
