import { DeleteIcon } from '@components';
import MenuOption from '../MenuOption';

import { getMessageFromDB, useDeleteMessageMutation } from '@hooks';
import { Message as DBMessage } from '@db';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { useDatabase } from '@providers';

const DeleteMenuOption = ({ chatRoomId, messageId, onDelete }: Props) => {
  const database = useDatabase();
  const { mutate } = useDeleteMessageMutation({
    onError: () => {
      Toast.show({
        type: 'warningToast',
        text1: 'Message could not be deleted! Please try again',
      });
    },
  });

  const deleteMessage = async () => {
    const message = (await getMessageFromDB({
      database,
      messageId,
    })) as DBMessage;
    mutate({ chatRoomId, messageId, message });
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
