import { Pressable } from 'react-native';

import { HeartIcon } from '@components';

import { useUnreactToMessageMutation } from '@hooks';
import { useToast } from '@providers';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const BubbleReaction = ({
  canUnreact,
  chatRoomId,
  messageId,
  reactionId,
}: Props) => {
  const showToast = useToast();
  const { mutate } = useUnreactToMessageMutation({
    onError: () => {
      showToast({
        label: 'Failed to unlike message! Please try again later.',
        type: 'warning',
      });
    },
  });

  const unreactToMessage = () => {
    if (canUnreact) {
      mutate({
        chatRoomId,
        messageId,
        reactionId,
      });
    }
  };

  return (
    <Pressable style={styles.wrapper} onPress={unreactToMessage}>
      <HeartIcon isFilled color={colors.vampireBlack} size={dimensions[2.5]} />
    </Pressable>
  );
};

export default BubbleReaction;
