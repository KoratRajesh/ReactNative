import * as Crypto from 'expo-crypto';
import {
  ProfileSectionReplyMessage,
  ProfileSectionReplyMeta,
} from 'types/Chat/Message/UserSentMessage';

function createProfileSectionReplyMessage({
  meta,
  content,
  senderId,
}: {
  meta: ProfileSectionReplyMeta;
  content: string;
  senderId: number;
}): ProfileSectionReplyMessage {
  const creationTime = Date.now();
  const messageId = Crypto.randomUUID();
  return {
    meta: meta,
    messageId,
    type: 'profileSectionReply',
    content: content,
    createdAt: creationTime,
    isDeleted: false,
    senderId,
    sendStatus: 'sending',
    updatedAt: creationTime,
    reactions: [],
  };
}
export { createProfileSectionReplyMessage };
