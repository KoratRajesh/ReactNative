import { ScrollView } from 'react-native';

import { ConversationsSection } from './components';

import styles from './styles';

import type { Props } from './types';

const FriendsTab = ({ maxVisibleConversations }: Props) => {
  return (
    <ScrollView
      contentContainerStyle={styles.wrapper}
      showsVerticalScrollIndicator={false}
    >
      <ConversationsSection maxVisibleCount={maxVisibleConversations} />
    </ScrollView>
  );
};

export default FriendsTab;
