import { HeartIcon } from '@components';
import MenuOption from '../MenuOption';

import { useReactToMessageMutation, useUnreactToMessageMutation } from '@hooks';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const ToggleLikeMenuOption = ({
  chatRoomId,
  isLiked,
  messageId,
  reactionId,
  onToggle,
}: Props) => {
  const { mutate: mutateLike } = useReactToMessageMutation({
    onError: () => {
      console.log('liking');
    },
  });
  const { mutate: mutateUnlike } = useUnreactToMessageMutation({
    onError: () => {
      console.log('error while unliking');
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
          color={colors._newColors.common.black}
          isFilled={isLiked}
          size={dimensions[5]}
        />
      }
      onPress={toggleLike}
    />
  );
};

export default ToggleLikeMenuOption;
