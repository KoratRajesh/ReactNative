import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheetProvider, ScreenFrame } from '@components';
import { Card, Header } from './components';

import { ChatRoomIdProvider } from './providers';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MatchProfileScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[5], bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const matchChatRoomId = route.params.chatRoomId;
  const matchId = route.params.userId;
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ChatRoomIdProvider chatRoomId={matchChatRoomId}>
      <BottomSheetProvider>
        <ScreenFrame screenName="Chat-Other user profile screen">
          <View style={[styles.wrapper, wrapperStyle]}>
            <Header onBackPress={navigateToPrevScreen} />
            <Card userId={matchId} />
          </View>
        </ScreenFrame>
      </BottomSheetProvider>
    </ChatRoomIdProvider>
  );
};

export default MatchProfileScreen;
