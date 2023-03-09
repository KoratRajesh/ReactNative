import { DeleteIcon } from '@components';
import MenuOption from '../MenuOption';

import { useDeleteMessageMutation } from '@hooks';
import { useToast } from '@providers';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const DeleteMenuOption = ({ chatRoomId, messageId, onDelete }: Props) => {
  const showToast = useToast();
  const { mutate } = useDeleteMessageMutation({
    onError: () => {
      showToast({
        label: 'Failed to delete message! Please try again later.',
        type: 'warning',
      });
    },
  });

  const deleteMessage = () => {
    mutate({ chatRoomId, messageId });
    onDelete();
  };

  return (
    <MenuOption
      icon={<DeleteIcon color={colors.cinnabarRed} size={dimensions[5]} />}
      label="Delete"
      labelColor={colors.cinnabarRed}
      onPress={deleteMessage}
    />
  );
};

export default DeleteMenuOption;
