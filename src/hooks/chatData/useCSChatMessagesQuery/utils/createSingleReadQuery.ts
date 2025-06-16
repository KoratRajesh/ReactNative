import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';

import type { UserSentMessage } from '@types';

interface Args {
  beforeMessage?: UserSentMessage;
  chatRoomId: string;
  requestedListSize: number;
}

const createSingleReadQuery = ({
  chatRoomId,
  beforeMessage,
  requestedListSize,
}: Args) => {
  let query:
    | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
    | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore()
      .collection('support-chatrooms_v2')
      .doc(chatRoomId)
      .collection('chats');

  if (beforeMessage) {
    query = query.where('created_at', '<', beforeMessage.createdAt);
  }

  query = query
    .where('is_deleted', '==', false)
    .orderBy('created_at', 'desc')
    .limit(requestedListSize);

  return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
};

export default createSingleReadQuery;
