import { useChatListQuery } from '@hooks';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import { ConversationsSection, NewMatchesSection } from './components';

import styles from './styles';

import type { Props } from './types';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  const [refreshing, setRefreshing] = useState(false);
  const { refetch: refreshConversations } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });
  const { refetch: refetchNewMatches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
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
      <NewMatchesSection />
      <ConversationsSection maxVisibleCount={maxVisibleConversations} />
    </ScrollView>
  );
};

export default MatchesTab;
