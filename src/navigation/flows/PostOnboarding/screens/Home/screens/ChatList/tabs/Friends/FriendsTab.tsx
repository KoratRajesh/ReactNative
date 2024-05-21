import { ScrollView } from 'react-native';

import { ConversationsSection } from './components';

import styles from './styles';

import type { Props } from './types';
import { useChatListQuery } from '@hooks';

const FriendsTab = ({ maxVisibleConversations }: Props) => {
  const { data: friendsList } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });
  const length = friendsList?.length ?? 0;
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.wrapper,
        { flexDirection: length > 0 ? 'column-reverse' : 'column' },
      ]}
    >
      <ConversationsSection maxVisibleCount={maxVisibleConversations} />
    </ScrollView>
  );
};

export default FriendsTab;
