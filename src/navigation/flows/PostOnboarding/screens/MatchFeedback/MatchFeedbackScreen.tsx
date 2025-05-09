import { BottomSheetProvider, ScreenFrame } from '@components';
import { Card, Header } from './components';
import type { Props } from './types';
import { StackActions } from '@react-navigation/native';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useViewProfileMutation } from '@hooks';
import styles from './styles';

const MatchFeedbackScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };

  // const matchChatRoomId = route.params.chatRoomId;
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
    <BottomSheetProvider>
      <ScreenFrame screenName="Match feedback screen">
        <View style={[styles.wrapper, wrapperStyle]}>
          <Header onBackPress={navigateToPrevScreen} />
          <Card userId={matchId} />
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default MatchFeedbackScreen;
