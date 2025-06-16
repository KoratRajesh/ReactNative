import { BottomSheetProvider, ScreenFrame } from '@components';
import { Card, Header } from './components';

import { ChatRoomIdProvider } from './providers';
import type { Props } from './types';
import { StackActions } from '@react-navigation/native';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import styles from './styles';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useViewProfileMutation } from '@hooks';

const MatchProfileScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[5], bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const matchChatRoomId = route.params.chatRoomId;
  const matchId = route.params.userId;
  const from = route.params.from;
  const { mutate } = useViewProfileMutation({});

  useEffect(() => {
    if (matchId)
      mutate({
        payload: {
          flow_name:
            from == 'schmoozedYou' ? 'SY_POST_MATCH_VIEW' : 'CHAT_PROFILE_VIEW',
          other_user_ids: [matchId],
        },
      });
  }, [from, matchId, mutate]);
  const navigateToPrevScreen = () => {
    if (from == 'schmoozedYou') {
      navigation.dispatch(StackActions.pop(2));
      return;
    }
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
