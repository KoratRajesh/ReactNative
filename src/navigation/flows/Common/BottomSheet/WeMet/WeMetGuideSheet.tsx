import { BaseButton, StyledText } from '@components';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import React from 'react';

const WeMetGuideSheet = ({ onDismiss }) => {
  return (
    <View
      style={{
        gap: 12,
        paddingHorizontal: 20,
      }}
    >
      <StyledText
        variant="h3"
        style={{
          textAlign: 'center',
          marginTop: 12,
        }}
      >
        You can find this option later inside the chatroom
      </StyledText>
      <FastImage
        resizeMode="contain"
        source={require('@images/chat-screen/we-met-guide.webp')}
        style={{
          width: '100%',
          aspectRatio: 335 / 255,
          marginBottom: 12,
        }}
      />
      <BaseButton label="Ok, got it" onPress={onDismiss} />
    </View>
  );
};

export default React.memo(WeMetGuideSheet);
