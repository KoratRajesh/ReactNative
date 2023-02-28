import { ScrollView } from 'react-native';

import Message from '../Message';

import styles from './styles';

import type { Props } from './types';

const SinglePagedMessageList = ({
  messages,
  otherUserName,
  selfUserId,
  selfUserName,
}: Props) => {
  const renderedMessages = messages.map((message, index) => {
    return (
      <Message
        key={`${message.type}-${index}`}
        data={message}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
        selfUserName={selfUserName}
      />
    );
  });

  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      {renderedMessages}
    </ScrollView>
  );
};

export default SinglePagedMessageList;
