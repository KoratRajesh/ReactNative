import firestore from '@react-native-firebase/firestore';

const createFirestoreQuery = ({ chatroomId, sessionId }) => {
  const query = firestore()
    .collection('chatrooms_v2')
    .doc(chatroomId)
    .collection('assistant-chat')
    .doc(sessionId)
    .collection('responses')
    .orderBy('created_at', 'desc');
  return query;
};

export default createFirestoreQuery;
