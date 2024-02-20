import { DeleteIcon } from '@components';
import MenuOption from '../MenuOption';

import { useDeleteMessageMutation } from '@hooks';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import Toast from 'react-native-toast-message';

const DeleteMenuOption = ({
  chatRoomId,
  messageId,
  onDelete,
  isNotSent,
}: Props) => {
  const { mutate } = useDeleteMessageMutation({
    onError: () => {
      Toast.show({
        type: 'warningToast',
        text1: 'Message could not be deleted! Please try again',
      });
    },
  });

  const deleteMessage = async () => {
    mutate({ chatRoomId, messageId, checkMessageExists: isNotSent });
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
