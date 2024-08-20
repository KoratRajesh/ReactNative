import firestore from '@react-native-firebase/firestore';

const createFirestoreQuery = ({ chatroomId, sessionId, userId }) => {
  const query = firestore()
    .collection('chatrooms_v2')
    .doc(chatroomId)
    .collection('pickup-lines')
    .doc(sessionId)
    .collection('responses')
    .where('sender', '==', userId)
    .orderBy('created_at', 'desc');
  return query;
};

export default createFirestoreQuery;
