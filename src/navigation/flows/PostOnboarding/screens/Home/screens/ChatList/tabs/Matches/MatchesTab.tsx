import {
  ConversationsSection,
  MatchesEmptyStates,
  NewMatchesSection,
} from './components';
import { RefreshControl, ScrollView } from 'react-native';
import { Show } from '@components';
import { useCallback, useEffect, useState } from 'react';
import { useChatListQuery } from '@hooks';
import type { Props } from './types';
import styles from './styles';
import { useRealm } from '@realm/react';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  const [chatRoomBooleans, setChatRoomBooleans] = useState({
    hasMatches: false,
    hasOutreach: false,
  });

  const [refreshing, setRefreshing] = useState(false);

  const { refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const realm = useRealm();

  const calculateHasMatches = useCallback((list) => {
    if (!list) return;
    if (list.length === 0) return;

    const hasOutreach = list.some((chatroom) => chatroom.type === 'OUTREACH');
    const hasMatches = list.some(
      (chatroom) =>
        chatroom.type === 'MATCH' ||
        chatroom.type === 'REWARDS' ||
        chatroom.type === 'EXTERNAL'
    );
    setChatRoomBooleans({
      hasMatches,
      hasOutreach,
    });
  }, []);

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'REWARDS']
    );
    calculateHasMatches(filteredObjects);

    filteredObjects.addListener((collection) => {
      calculateHasMatches(collection);
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [calculateHasMatches, realm]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refetchNewMatches();
      refreshConversations();
      setRefreshing(false);
    }, 2000);
  }, [refetchNewMatches, refreshConversations]);

  return (
    <Show
      when={chatRoomBooleans.hasMatches}
      fallback={
        <MatchesEmptyStates hasOutreach={chatRoomBooleans.hasOutreach} />
      }
    >
      <ScrollView
        contentContainerStyle={styles.wrapper}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <NewMatchesSection />
        <ConversationsSection maxVisibleCount={maxVisibleConversations} />
      </ScrollView>
    </Show>
  );
};

export default MatchesTab;
