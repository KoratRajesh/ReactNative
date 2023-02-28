import { View } from 'react-native';

import Bubble from '../Bubble';
import TimeTag from '../TimeTag';
import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const Message = ({ data, otherUserName, selfUserId, selfUserName }: Props) => {
  // TODO: Handle other type cases.
  switch (data.type) {
    case 'dateStamp':
      return <TimeTag timestamp={data.time} />;
    case 'media':
    case 'mediaReply':
    case 'text':
    case 'textReply': {
      const isSentBySelf = data.senderId === selfUserId;
      return (
        <View
          style={[
            styles.bubbleWrapper,
            isSentBySelf
              ? styles.selfBubbleWrapper
              : styles.otherUserBubbleWrapper,
          ]}
        >
          <Bubble
            message={data}
            otherUserName={otherUserName}
            selfId={selfUserId}
            selfName={selfUserName}
          />
        </View>
      );
    }
    default:
      // TODO: Remove this when other types are added.
      return <StyledText>{data.type}</StyledText>;
  }
};

export default Message;
