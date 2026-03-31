import { AnalyticsManager, EventEnum } from '@managers';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import type { UserSentMessage } from '@types';
import * as Crypto from 'expo-crypto';
import { Alert } from 'react-native';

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

    if (chatRoomDoc && chatRoomDoc.exists()) {
      const data = chatRoomDoc.data();
      return data?.conversation_id || null;
    }

    return null;
  } catch (error) {
    console.error('Error getting session ID:', error);
    return null;
  }
};

const date = Date.now();

const createSingleReadQuery = ({
  chatRoomId,
  beforeMessage,
  requestedListSize,
  sessionId,
}: Args) => {
  let query:
    | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
    | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore()
      .collection('genie-chatrooms')
      .doc(chatRoomId)
      .collection('chats');

  if (beforeMessage) {
    query = query.where('created_at', '<', beforeMessage.createdAt);
  }
  query = query
    .where('conversation_id', '==', sessionId)
    .orderBy('created_at', 'desc')
    .limit(requestedListSize);
  return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
};

const getSnapShotQuery = (chatRoomId: string, sessionId: string) => {
  const query:
    | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
    | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore()
      .collection('genie-chatrooms')
      .doc(chatRoomId)
      .collection('chats')
      .where('conversation_id', '==', sessionId)
      .where('updated_at', '>', date);
  return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
};

const clearSessionId = async (chatRoomId: string) => {
  try {
    await firestore().collection('genie-chatrooms').doc(chatRoomId).update({
      conversation_id: Crypto.randomUUID(),
      last_message_details: null,
    });
  } catch (e) {
    console.log(e.message);
    Alert.alert('Something went wrong');
    throw new Error(e.message);
  }
};
const getGenieChatroomsCountAndSendAnalytics = async (userId) => {
  if (!userId) {
    return;
  }
  try {
    const countSnap = await firestore()
      .collection('genie-chatrooms')
      .where('user_id', '==', userId)
      .count()
      .get();
    const count = countSnap.data().count;
    AnalyticsManager.logEvent({
      eventName: 'Number of chatrooms',
      eventType: EventEnum.GENIE_CHATROOMS_COUNT,
      properties: {
        no_of_genie_chatrooms: count,
      },
    });
  } catch (err) {
    console.error(err.message);
  }
};
export {
  clearSessionId,
  createSingleReadQuery,
  getGenieChatroomsCountAndSendAnalytics,
  getSessionId,
  getSnapShotQuery,
};
