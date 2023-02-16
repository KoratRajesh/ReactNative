import { ScrollView } from 'react-native';

import { ConversationsSection, NewMatchesSection } from './components';
import { Divider } from '@components';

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
