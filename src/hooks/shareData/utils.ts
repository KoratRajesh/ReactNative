import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { RawRecentlySharedUser, RecentlySharedUser } from '@types';

export const getParsedRecentList = (
  chatRoomRawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>
) => {
  const chatRoomList: RecentlySharedUser[] = [];

  chatRoomRawCollection.docs.forEach((doc) => {
    const rawChatRoom = doc.data() as RawRecentlySharedUser;
    chatRoomList.push({
      externalShareMeta: {
        contactName: rawChatRoom.external_share_meta.contact_name,
        contactNo: rawChatRoom.external_share_meta.contact_no,
        sharePlatformId: rawChatRoom.external_share_meta.share_platform_id,
      },
      internalShareMeta: {
        profilePhoto: rawChatRoom.internal_share_meta.profile_photo,
        shareWithUserId: rawChatRoom.internal_share_meta.share_with_user_id,
        userName: rawChatRoom.internal_share_meta.user_name,
      },
      shareType: rawChatRoom.share_type,
      updatedAt: rawChatRoom.updated_at,
      userId: rawChatRoom.user_id,
    });
  });
  return chatRoomList;
};
