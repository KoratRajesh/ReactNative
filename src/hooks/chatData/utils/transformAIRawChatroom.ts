import { ChatRoomUser, ChatRoomUserRaw } from '@types';

import camelise from 'camelize';
import transformRawMessage from './transformRawMessage';

const transformAIRawChatroom = (rawChatRoom) => {
  const parsedLastMessage = rawChatRoom.last_message_details
    ? transformRawMessage({ rawMessage: rawChatRoom.last_message_details })
    : null;
  const parsedData = {
    chatRoomId: rawChatRoom.chatroom_id,
    createdOn: rawChatRoom.created_on,
    isEmpty: rawChatRoom.is_empty,
    userIds: rawChatRoom.user_ids,
    userList: transformUserList(rawChatRoom.users),
    archived: rawChatRoom.archived ?? [],
    isGiftEnabled: rawChatRoom.is_gift_enabled ?? false,
    currentConversationId: rawChatRoom.current_conversation_id,
    invisibleToUserIds: rawChatRoom.invisible_to_user_ids ?? [],
    dismissedUserIds: rawChatRoom.dismissed_user_ids ?? [],
    isDeleted: rawChatRoom.is_deleted ?? false,
    isClosed: rawChatRoom.is_closed,
    botType: camelise(rawChatRoom.bot_type),
    lastMessageDetails: parsedLastMessage,
    lastMessageSender: rawChatRoom.last_message_details
      ? rawChatRoom.last_message_details.sender
      : -1,
    paywallDetails: rawChatRoom.paywall_details
      ? {
          status: rawChatRoom.paywall_details.status,
          skuIds: rawChatRoom.paywall_details.sku_ids,
        }
      : null,
  };

  return parsedData;
};

const transformUserList = (rawList: ChatRoomUserRaw[]) => {
  const userList: ChatRoomUser[] = rawList.map((userData) => {
    return {
      firstName: userData.first_name,
      profilePicUrl: userData.profile_pic_data,
      userId: userData.user_id,
      lastReadTime: userData.last_read_time,
      showSuspiciousActivityPrompt: userData.show_suspicious_activity_prompt,
      weMetState: userData.we_met_state,
    };
  });

  return userList;
};
export default transformAIRawChatroom;
