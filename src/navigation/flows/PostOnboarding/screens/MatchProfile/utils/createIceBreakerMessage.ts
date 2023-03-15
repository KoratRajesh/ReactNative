import * as Crypto from 'expo-crypto';

import type { IceBreakerMessage } from '@types';

type RequiredData = Pick<
  IceBreakerMessage,
  'content' | 'iceBreakerData' | 'senderId'
>;

const createIceBreakerMessage = ({
  content,
  iceBreakerData,
  senderId,
}: RequiredData): IceBreakerMessage => {
  const creationTime = Date.now();
  const messageId = Crypto.randomUUID();

  return {
    content,
    iceBreakerData,
    messageId,
    senderId,
    createdAt: creationTime,
    isDeleted: false,
    sendStatus: 'sending',
    type: 'iceBreaker',
    updatedAt: creationTime,
  };
};

export default createIceBreakerMessage;
