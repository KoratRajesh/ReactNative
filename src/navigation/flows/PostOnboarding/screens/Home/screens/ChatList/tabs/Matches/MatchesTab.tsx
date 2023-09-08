import { Show, StyledText, BaseButton } from '@components';
import FastImage from 'react-native-fast-image';
import { useChatListQuery } from '@hooks';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import {
  ConversationsSection,
  DeletedUsersSection,
  NewMatchesSection,
} from './components';

import styles from './styles';

import type { Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';
import { useNavigation } from '@react-navigation/native';
import { ChatListScreenNavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const navigateToMemesTab = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Swipe Memes',
    });
    navigation.navigate('MemeSwipe');
  };

  const [refreshing, setRefreshing] = useState(false);
  const { data: nonEmpty, refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });
  const { data: empty, refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const { data: deleted } = useChatListQuery({
    chatListType: 'deleted',
    chatRoomType: 'both',
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refetchNewMatches();
      refreshConversations();
      setRefreshing(false);
    }, 2000);
  }, [refetchNewMatches, refreshConversations]);

  return (
    <ScrollView
      contentContainerStyle={styles.wrapper}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Show
        fallback={
          <View
            style={{
              alignContent: 'center',
              gap: dimensions[3],
            }}
          >
            <StyledText variant="b2-b">Conversations</StyledText>
            <FastImage
              resizeMode="contain"
              source={require('@images/chat-list-screen/loading.webp')}
              style={{
                height: 130,
                marginTop: dimensions[2],
                width: '100%',
              }}
            />
            <FastImage
              source={require('@assets/gif/chat-list/empty-chats.gif')}
              style={{
                borderRadius: borderRadii['sm'],
                height: 150,
                aspectRatio: 1,
                marginTop: dimensions[2],
                alignSelf: 'center',
              }}
            />
            <StyledText
              variant="b2-m"
              style={{
                textAlign: 'center',
                color: colors.onyxBlue,
                marginTop: dimensions[1],
              }}
            >
              Swipe memes to reveal matches. Chatroom will be created if both
              schmooze
            </StyledText>
            <View style={{ alignSelf: 'center', marginTop: dimensions[2] }}>
              <BaseButton
                label="Swipe memes"
                size="sm"
                onPress={navigateToMemesTab}
              />
            </View>
          </View>
        }
        when={
          !(
            nonEmpty?.length === 0 &&
            empty?.length === 0 &&
            deleted?.length === 0
          )
        }
      >
        <>
          <NewMatchesSection />
          <ConversationsSection maxVisibleCount={maxVisibleConversations} />
          <DeletedUsersSection />
        </>
      </Show>
    </ScrollView>
  );
};

export default MatchesTab;
