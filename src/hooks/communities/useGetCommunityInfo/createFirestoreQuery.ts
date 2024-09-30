import firestore from '@react-native-firebase/firestore';

interface Args {
  communityIdentifiers: string[];
}

const createFirestoreQuery = ({ communityIdentifiers }: Args) => {
  const query = firestore()
    .collection('communities')
    .where('chatroom_identifier', 'in', communityIdentifiers);

  return query;
};

export default createFirestoreQuery;
