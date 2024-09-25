import { View } from 'react-native';

import { ScreenFrame } from '@components';

import InputBox from '../InputBox';

const ChatInterface = () => {
  return (
    <ScreenFrame>
      <View style={{ flex: 1 }} />
      <InputBox chatRoomId="3232" />
    </ScreenFrame>
  );
};

export default ChatInterface;
