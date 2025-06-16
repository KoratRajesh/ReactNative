import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';

import type { UserSentMessage } from '@types';

interface Args {
  beforeMessage?: UserSentMessage;
  chatroomId: string;
  requestedListSize: number;
}

const createSingleReadQueryForCommunity = ({
  chatroomId,
  beforeMessage,
  requestedListSize,
}: Args) => {
  let query:
    | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
    | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection('communities').doc(chatroomId).collection('chats');

  if (beforeMessage) {
    query = query.where('created_at', '<', beforeMessage.createdAt);
  }

  query = query
    .where('is_deleted', '==', false)
    .orderBy('created_at', 'desc')
    .limit(requestedListSize);

  return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
};

export { createSingleReadQueryForCommunity };
