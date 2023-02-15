import { View } from 'react-native';
import { StyledText } from '@schmoozedating/oasis';

import { useChatList } from '@hooks';

import styles from './styles';

const ConversationsSection = () => {
  const { data } = useChatList();
  console.log(data);

  return (
    <View>
      <StyledText style={styles.heading} variant="h3">
        Conversations
      </StyledText>
    </View>
  );
};

export default ConversationsSection;
