import { HeartIcon } from '@components';
import MenuOption from '../MenuOption';

import { useReactToMessageMutation, useUnreactToMessageMutation } from '@hooks';
import { useToast } from '@providers';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const ToggleLikeMenuOption = ({
  chatRoomId,
  isLiked,
  messageId,
  reactionId,
  onToggle,
}: Props) => {
  const showToast = useToast();
  const { mutate: mutateLike } = useReactToMessageMutation({
    onError: () => {
      showToast({
        label: 'Failed to like message! Please try again later.',
        type: 'warning',
      });
    },
  });
  const { mutate: mutateUnlike } = useUnreactToMessageMutation({
    onError: () => {
      showToast({
        label: 'Failed to unlike message! Please try again later.',
        type: 'warning',
      });
    },
  });

  const toggleLike = () => {
    if (isLiked) {
      if (!reactionId) {
        throw new Error(
          'Reaction ID should not be empty during "Unlike" action.'
        );
      }

      mutateUnlike({
        chatRoomId,
        messageId,
        reactionId,
      });
    } else {
      mutateLike({
        chatRoomId,
        messageId,
        reaction: '+1',
      });
    }

    onToggle();
  };

  const label = isLiked ? 'Unlike' : 'Like';

  return (
    <MenuOption
      label={label}
      icon={
        <HeartIcon
          color={colors.black}
          isFilled={isLiked}
          size={dimensions[5]}
        />
      }
      onPress={toggleLike}
    />
  );
};

export default ToggleLikeMenuOption;
