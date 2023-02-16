import { Stack, StyledText } from '@components';

import { useChatList } from '@hooks';

import styles from './styles';

const ConversationsSection = () => {
  const { data } = useChatList();
  console.log(data);

  return (
    <Stack>
      <StyledText style={styles.heading} variant="h3">
        Conversations
      </StyledText>
    </Stack>
  );
};

export default ConversationsSection;
