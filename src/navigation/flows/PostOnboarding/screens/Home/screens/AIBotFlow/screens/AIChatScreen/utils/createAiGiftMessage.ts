import { AIGiftMessage } from '@types';
import * as Crypto from 'expo-crypto';

const createAiGiftMessage = (
  itemGroupType: string,
  senderId: number,
  itemUrl: string
): AIGiftMessage => {
  const currentDate = Date.now();
  return {
    content: itemGroupType,
    createdAt: currentDate,
    isDeleted: false,
    messageId: Crypto.randomUUID(),
    reactions: [],
    sendStatus: 'sending',
    updatedAt: currentDate,
    meta: {
      aiGift: {
        itemGroupType: itemGroupType,
        itemUrl,
      },
    },
    senderId,
    type: 'aiGift',
  };
};

export default createAiGiftMessage;
