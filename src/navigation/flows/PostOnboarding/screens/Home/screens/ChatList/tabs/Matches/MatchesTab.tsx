import { ScrollView } from 'react-native';

import { ConversationsSection, NewMatchesSection } from './components';
import { Divider, Stack } from '@components';

import { dimensions } from '@foundation';

const MatchesTab = () => {
  return (
    <ScrollView>
      <Stack gap={dimensions[6]}>
        <NewMatchesSection />
        <Divider />
        <ConversationsSection />
      </Stack>
    </ScrollView>
  );
};

export default MatchesTab;
