import firestore, {
    FirebaseFirestoreTypes,
  } from '@react-native-firebase/firestore';
  
  import type { UserSentMessage } from '@types';
  
  interface Args {
    beforeMessage?: UserSentMessage;
    chatRoomId: string;
    requestedListSize: number;
    userId: string;
  }
  
  const createSingleReadQuery = ({
    chatRoomId,
    beforeMessage,
    requestedListSize,
    userId,
  }: Args) => {
    let query:
      | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
      | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
      firestore().collection('genie-chatrooms').doc(chatRoomId).collection('chats');
  
    if (beforeMessage) {
      query = query.where('created_at', '<', beforeMessage.createdAt);
    }
  
    query = query
      .where('is_deleted', '==', false)
      .where('user_id', '==', userId)
      .orderBy('created_at', 'desc')
      .limit(requestedListSize);
  
    return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
  };
  
  export { createSingleReadQuery };
  