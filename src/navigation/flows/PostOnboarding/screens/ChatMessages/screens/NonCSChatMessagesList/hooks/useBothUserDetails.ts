import { useChatRoomDetailsQuery, useUserDetailsQuery } from '@hooks';

const useBothUserDetails = (chatRoomId: string) => {
  const { data: selfData } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
  });

  const { data: userList } = useChatRoomDetailsQuery({
    notifyOnChangeProps: ['data'],
    roomId: chatRoomId,
    select: (roomData) => roomData.userList,
  });

  // let otherUserId = -1;
  // let otherUserPlaceholderData: ChatRoomUser | null = null;
  // if (userList) {
  //   const otherUserIndex = userList[0].userId !== selfData?.userId ? 0 : 1;
  //   otherUserId = userList[otherUserIndex].userId;
  //   otherUserPlaceholderData = userList[otherUserIndex];
  // }

  // const { data: otherUserData } = useOtherUserDetailsQuery({
  //   userId: otherUserId,
  //   enabled: otherUserId !== -1,
  //   notifyOnChangeProps: ['data'],
  //   placeholderData: {
  //     dob: new Date(),
  //     firstName: otherUserPlaceholderData?.firstName ?? '',
  //     gender: 'Non-Binary',
  //     profilePhotoUrl: otherUserPlaceholderData?.profilePicUrl ?? '',
  //     userId: otherUserPlaceholderData?.userId ?? -1,
  //     hasSchmoozed: false,
  //     humorMatchPercent: 0,
  //     matchReasons: [],
  //     memeSeeds: [],
  //   },
  // });

  return {
    selfData,
    //otherUserData,
    userList,
  };
};

export default useBothUserDetails;
