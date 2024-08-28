import { BackWithShaftIcon, StyledText, TopNavIconButton } from '@components';

import FastImage from 'react-native-fast-image';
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
      }}
    >
      <View
        style={{
          flexDirection: 'row',

          gap: 12,
          alignItems: 'flex-start',
          alignContent: 'flex-start',
          justifyContent: 'flex-start',
          width: '100%',
          position: 'absolute',
        }}
      >
        <TopNavIconButton icon={<BackWithShaftIcon />} onPress={onPressBack} />
      </View>
      <FastImage
        source={require('@images/ai-chat-assistant/genie-chat-icon.webp')}
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          marginTop: 20,
          marginBottom: 8,
        }}
      />
      <StyledText
        variant="h3"
        style={{
          marginBottom: 12,
        }}
      >
        Ask Genie
      </StyledText>
      {/* <View style={[styles.shadowWrapper, styles.wrapper]}>
        <ChatInputBox
          autoFocus
          onBlur={blurHandler}
          onFocus={focusHandler}
          onSend={onSend}
        />
      </View> */}
      <TextArea
        autoFocus
        showButton
        isTextEmpty={text.length === 0}
        onChangeText={setText}
        onPress={() => {
          onSend(text);
        }}
      />
    </View>
  );
};

export default TextInputBottomSheet;
