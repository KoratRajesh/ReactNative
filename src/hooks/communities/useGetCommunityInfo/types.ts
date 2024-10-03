import { Message, MessageRaw } from '@types';

export type CommunityRaw = {
  active_count: string;
  chatroom_id: string;
  chatroom_identifier: string;
  description: string;
  header_description: string;

  last_message_details?: MessageRaw;
  main_image: string;
  title: string;
  user_photos: string[];
};

export type Community = {
  activeCount: string;
  chatroomId: string;
  chatroomIdentifier: string;
  description: string;
  headerDescription: string;

  lastMessageDetails?: Message | null;
  mainImage: string;
  title: string;
  userPhotos: string[];
};
