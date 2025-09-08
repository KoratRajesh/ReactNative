import { colors, dimensions } from '@foundation';
import {
  useDeleteCommunityMessageMutation,
  useDeleteMessageMutation,
} from '@hooks';

import { DeleteIcon } from '@components';
import MenuOption from '../MenuOption';
import type { Props } from './types';
import Toast from 'react-native-toast-message';
import { View } from 'react-native';
const DeleteMenuOption = ({
  chatRoomId,
  messageId,
  onDelete,
  isCommunityChat,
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

  const { mutate: communityMessageDelete } = useDeleteCommunityMessageMutation(
    {}
  );

  const deleteMessage = async () => {
    if (isCommunityChat) {
      communityMessageDelete({
        chatroomId: chatRoomId,
        messageId,
      });
    } else mutate({ chatRoomId, messageId, checkMessageExists: isNotSent });
    onDelete();
  };

  return (
    <MenuOption
      iconPosition="left"
      label="Delete"
      labelColor={colors.semantics.cinnamonRed}
      icon={
        <View style={{ marginRight: dimensions[2] }}>
          <DeleteIcon
            color={colors.semantics.cinnamonRed}
            size={dimensions[5]}
          />
        </View>
      }
      onPress={deleteMessage}
    />
  );
};

export default DeleteMenuOption;
