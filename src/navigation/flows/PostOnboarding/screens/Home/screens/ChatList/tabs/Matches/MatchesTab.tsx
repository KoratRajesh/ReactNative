import { ScrollView } from 'react-native';

import { ConversationsSection, NewMatchesSection } from './components';

import styles from './styles';

import type { Props } from './types';

const MatchesTab = ({ maxVisibleConversations }: Props) => {
  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <NewMatchesSection />
      <ConversationsSection maxVisibleCount={maxVisibleConversations} />
    </ScrollView>
  );
};

export default MatchesTab;
