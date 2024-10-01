import { Message, MessageRaw } from '@types';

export type CommunityRaw = {
  active_count: string;
  chatroom_id: string;
  chatroom_identifier: string;
  description: string;
  title: string;
  user_photos: string[];
  last_message_details?: MessageRaw;
};

export type Community = {
  activeCount: string;
  chatroomId: string;
  chatroomIdentifier: string;
  description: string;
  title: string;
  userPhotos: string[];
  lastMessageDetails?: Message | null;
};
