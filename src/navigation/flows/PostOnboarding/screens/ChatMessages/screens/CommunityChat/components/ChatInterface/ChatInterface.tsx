import { View } from 'react-native';

import { ScreenFrame } from '@components';

import InputBox from '../InputBox';
import { KeyboardAdjustableFrame } from '../../../../components';

const ChatInterface = () => {
  return (
    <ScreenFrame>
      <KeyboardAdjustableFrame>
        <View style={{ flex: 1 }} />

        <InputBox chatRoomId="3232" />
      </KeyboardAdjustableFrame>
    </ScreenFrame>
  );
};

export default ChatInterface;
