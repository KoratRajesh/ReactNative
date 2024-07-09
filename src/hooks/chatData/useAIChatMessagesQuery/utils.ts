import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';

import type { UserSentMessage } from '@types';

interface Args {
  beforeMessage?: UserSentMessage;
  chatRoomId: string;
  requestedListSize: number;
  conversationId: string;
}

const createSingleReadQuery = ({
  chatRoomId,
  beforeMessage,
  requestedListSize,
  conversationId,
}: Args) => {
  let query:
    | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
    | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection('ai-chatrooms').doc(chatRoomId).collection('chats');

  if (beforeMessage) {
    query = query.where('created_at', '<', beforeMessage.createdAt);
  }

  query = query
    .where('is_deleted', '==', false)
    .where('conversation_id', '==', conversationId)
    .orderBy('created_at', 'desc')
    .limit(requestedListSize);

  return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
};

export { createSingleReadQuery };
