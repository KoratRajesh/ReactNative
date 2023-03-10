import { useChatRoomDetailsQuery, useUserDetailsQuery } from '@hooks';

import type { ChatRoomUser } from '@types';

// TODO: Refactor this hook to consume data from `user-profiles` collection or API.
const useBothUserDetails = (chatRoomId: string) => {
  const { data: selfId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data: userList } = useChatRoomDetailsQuery({
    notifyOnChangeProps: ['data'],
    roomId: chatRoomId,
    select: (roomData) => roomData.userList,
  });

  let selfData: ChatRoomUser | null = null;
  let otherUserData: ChatRoomUser | null = null;

  if (userList) {
    const selfIndex = userList[0].userId === selfId ? 0 : 1;

    selfData = userList[selfIndex];
    otherUserData = userList[1 - selfIndex];
  }

  return {
    selfData,
    otherUserData,
  };
};

export default useBothUserDetails;
