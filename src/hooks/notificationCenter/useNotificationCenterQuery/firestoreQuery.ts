import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';

import { NotificationCenterItem } from './types';

interface Args {
  beforeMessage?: NotificationCenterItem;
  userId: number;
  requestedListSize: number;
}

const createSingleReadQuery = ({
  userId,
  beforeMessage,
  requestedListSize,
}: Args) => {
  let query:
    | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
    | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore()
      .collection('notification_centre_v2')
      .doc(`${userId}`)
      .collection('notifications');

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
