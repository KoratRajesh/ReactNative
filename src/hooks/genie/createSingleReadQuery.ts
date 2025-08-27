import firestore, {
    FirebaseFirestoreTypes,
  } from '@react-native-firebase/firestore';
  
  import type { UserSentMessage } from '@types';
  
  interface Args {
    beforeMessage?: UserSentMessage;
    chatRoomId: string;
    requestedListSize: number;
    sessionId: string;
  }
  
  /**
   * Get session ID for a specific chat room
   * @param chatRoomId - The ID of the chat room
   * @returns Promise<string | null> - The session ID or null if not found
   */
  const getSessionId = async (chatRoomId: string): Promise<string | null> => {
    try {
      const chatRoomDoc = await firestore()
        .collection('genie-chatrooms')
        .doc(chatRoomId)
        .get();
      
      if (chatRoomDoc.exists()) {
        const data = chatRoomDoc.data();
        return data?.session_id || null;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting session ID:', error);
      return null;
    }
  };
  
  const createSingleReadQuery =  ({
    chatRoomId,
    beforeMessage,
    requestedListSize,
    sessionId
  }: Args) => {
    let query:
      | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
      | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
      firestore().collection('genie-chatrooms').doc(chatRoomId).collection('chats');
  
    if (beforeMessage) {
      query = query.where('created_at', '<', beforeMessage.createdAt);
    }
    query = query
      .where('conversation_id', '==', sessionId)
      .orderBy('created_at', 'desc')
      .limit(requestedListSize);
    return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
  };


  const getSnapShotQuery = (chatRoomId:string, sessionId:string)=>{
    const query:
    | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
    | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection('genie-chatrooms').doc(chatRoomId).collection('chats').where('conversation_id', '==', sessionId);
    return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
  }

  export { createSingleReadQuery, getSessionId, getSnapShotQuery };
  