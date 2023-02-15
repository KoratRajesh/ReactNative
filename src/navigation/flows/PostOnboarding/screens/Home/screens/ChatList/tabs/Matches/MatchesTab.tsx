import { ScrollView } from 'react-native';
import { Divider } from '@schmoozedating/oasis';

import { ConversationsSection, NewMatchesSection } from './components';

import styles from './styles';

const MatchesTab = () => {
  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <NewMatchesSection />
      <Divider />
      <ConversationsSection />
    </ScrollView>
  );
};

export default MatchesTab;
