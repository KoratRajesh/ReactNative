import firestore from '@react-native-firebase/firestore';

interface Args {
  chatListType: 'matchesAndOutreach' | 'friends' | 'both';
  userId: number;
  chatRoomType: 'empty' | 'nonEmpty' | 'both';
}

const createFirestoreQuery = ({ chatListType, chatRoomType, userId }: Args) => {
  let query = firestore()
    .collection('chatrooms_v2')
    .where('user_ids', 'array-contains', userId)
    .where('is_active', '==', true);

  if (chatListType === 'friends') {
    query = query.where('doc_type', '==', 'BFF_MATCH');
  } else if (chatListType === 'matchesAndOutreach') {
    query = query.where('doc_type', 'in', [
      'GOLDEN_MATCH',
      'MATCH',
      'OUTREACH',
    ]);
  }

  if (chatRoomType !== 'both') {
    const hasEmptyRoomsOnly = chatRoomType === 'empty';
    query = query.where('is_empty', '==', hasEmptyRoomsOnly);
  }

  /**
   * The reason for not applying `orderBy('last_chatroom_details.updated_at', 'des')` is
   * because some chatrooms do not have `last_chatroom_details`. In those cases, the ones
   * without `last_chatroom_details` will get filtered out. Moreover, when there's no info
   * about last message, the chatroom's `created_on` value should be used as a fallback
   * for sorting. Firebase does not have any mechanism for fallback keys. For these
   * reasons, sorting is done locally.
   */

  return query;
};

export default createFirestoreQuery;
