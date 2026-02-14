import { primitiveStorage } from '@storage';
import { Message } from '@types';

const MESSAGE_CACHE_PREFIX = 'chat_messages_v2_';

export const saveLast20Messages = (chatRoomId: string, messages: Message[]) => {
  try {
    const last20 = messages.slice(0, 20);
    primitiveStorage.set(
      `${MESSAGE_CACHE_PREFIX}${chatRoomId}`,
      JSON.stringify(last20)
    );
  } catch (error) {
    console.error('Failed to save messages to primitive storage', error);
  }
};

export const getLast20Messages = (chatRoomId: string): Message[] => {
  try {
    const data = primitiveStorage.getString(
      `${MESSAGE_CACHE_PREFIX}${chatRoomId}`
    );
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get messages from primitive storage', error);
    return [];
  }
};
