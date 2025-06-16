import { BackWithShaftIcon, StyledText, TopNavIconButton } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { TextArea } from './components';
import { View } from 'react-native';
import { useState } from 'react';

const TextInputBottomSheet = ({ onSendMessage, onPressBack }) => {
  const onSend = (message: string) => {
    onSendMessage(message);
  };

  const [text, setText] = useState('');

  return (
    <View
      style={{
        alignContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        width: '100%',

        gap: 12,
      }}
    >
      <View
        style={{
          flexDirection: 'row',

          gap: 12,
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'flex-start',
          width: '100%',
        }}
      >
        <TopNavIconButton icon={<BackWithShaftIcon />} onPress={onPressBack} />
        <FastImage
          source={require('@images/ai-chat-assistant/genie-chat-icon.webp')}
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
          }}
        />

        <StyledText variant="h4">Ask Genie</StyledText>
      </View>
      <StyledText
        variant="b2-m"
        style={{
          textAlign: 'left',
          width: '100%',
          marginVertical: 8,
        }}
      >
        For a clever reply or something else
      </StyledText>

      <TextArea
        autoFocus
        showButton
        isTextEmpty={text.length === 0}
        placeholder={'Type your question here'}
        onChangeText={setText}
        onPress={() => {
          onSend(text);
        }}
      />
    </View>
  );
};

export default TextInputBottomSheet;
