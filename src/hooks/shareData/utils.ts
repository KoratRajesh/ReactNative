import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { RawRecentlySharedUser, RecentlySharedUser } from '@types';

export const getParsedRecentList = (
  chatRoomRawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>
) => {
  const chatRoomList: RecentlySharedUser[] = [];

  chatRoomRawCollection.docs.forEach((doc) => {
    const rawChatRoom = doc.data() as RawRecentlySharedUser;

    chatRoomList.push({
      contactNo: rawChatRoom.contact_no,
      createdAt: rawChatRoom.created_at,
      profileUrl: rawChatRoom.profile_url,
      sharePlatform: rawChatRoom.share_platform,
      shareType: rawChatRoom.share_type,
      updatedAt: rawChatRoom.updated_at,
      userId: rawChatRoom.user_id,
      userName: rawChatRoom.user_name,
      id: rawChatRoom.id,
    });
  });
  return chatRoomList;
};
