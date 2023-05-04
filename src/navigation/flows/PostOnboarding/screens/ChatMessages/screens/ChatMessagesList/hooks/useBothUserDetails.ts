import {
  useChatRoomDetailsQuery,
  useOtherUserDetailsQuery,
  useUserDetailsQuery,
} from '@hooks';

import { ChatRoomUser, ReviewState } from '@types';

const useBothUserDetails = (chatRoomId: string) => {
  const { data: selfData } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
  });

  const { data: userList } = useChatRoomDetailsQuery({
    notifyOnChangeProps: ['data'],
    roomId: chatRoomId,
    select: (roomData) => roomData.userList,
  });

  let otherUserId = -1;
  let otherUserPlaceholderData: ChatRoomUser | null = null;
  if (userList) {
    const otherUserIndex = userList[0].userId !== selfData?.userId ? 0 : 1;
    otherUserId = userList[otherUserIndex].userId;
    otherUserPlaceholderData = userList[otherUserIndex];
  }

  const { data: otherUserData } = useOtherUserDetailsQuery({
    userId: otherUserId,
    enabled: otherUserId !== -1,
    notifyOnChangeProps: ['data'],
    placeholderData: {
      activeChatroomCount: 0,
      activeMatchesCount: 0,
      dob: new Date(),
      firstName: otherUserPlaceholderData?.firstName ?? '',
      gender: 'Non-Binary',
      hasExpandedMatchesBracket: false,
      hasMatchesSlightlyAway: false,
      isDeleted: false,
      isOnboardingComplete: false,
      matchWithGenders: [],
      matchWithMaxAge: 0,
      matchWithMinAge: 0,
      maxMatchDistance: 0,
      profilePhotoUrl: otherUserPlaceholderData?.profilePicUrl ?? '',
      reviewState: ReviewState.Approved,
      userId: otherUserPlaceholderData?.userId ?? -1,
    },
  });

  return {
    selfData,
    otherUserData,
  };
};

export default useBothUserDetails;
