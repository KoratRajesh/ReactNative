import { View } from 'react-native';
import { Show, StyledText } from '@components';
import { RecentTile } from './components/RecentTile';
import { useRecentShareListQuery } from '@hooks';
import { useCallback, useContext, useEffect, useState } from 'react';
import { RecentlySharedUser } from '@types';
import { dimensions } from '@foundation';
import { FlatList } from 'react-native-gesture-handler';
import { MemeSheetContext } from './providers/ShareProvider';
import { AllChatRoom } from '@hooks/chatData/useChatListQuery/types';
import { ISelectedChatRoom } from './providers/types';
type IParams = {
  chatRoomData: AllChatRoom[] | undefined;
};
const RecentSection = ({ chatRoomData }: IParams) => {
  const { data } = useRecentShareListQuery({});
  const [rooms, setRooms] = useState<ISelectedChatRoom[]>([]);
  const { selectedChatrooms, setSelectedChatrooms } =
    useContext(MemeSheetContext);
  const toggleSelection = useCallback(
    (item: RecentlySharedUser) => {
      const isSelected = selectedChatrooms.some((room) =>
        room.userIds.includes(item.internalShareMeta.shareWithUserId)
      );
      if (isSelected) {
        setSelectedChatrooms((prevState) =>
          prevState.filter(
            (room) =>
              !room.userIds.includes(item.internalShareMeta.shareWithUserId)
          )
        );
      } else {
        const filteredArray = rooms.filter((each) => {
          return each.userIds.includes(item.internalShareMeta.shareWithUserId);
        });
        setSelectedChatrooms((prevState) => [
          ...new Set([...prevState, ...filteredArray]),
        ]);
      }
    },
    [setSelectedChatrooms, selectedChatrooms, rooms]
  );
  useEffect(() => {
    if (chatRoomData) {
      setRooms(
        chatRoomData.map((chatRoom) => {
          return { chatRoomId: chatRoom.chatRoomId, userIds: chatRoom.userIds };
        })
      );
    }
  }, [chatRoomData]);
  console.log(data?.length);
  return (
    <Show when={(data?.length ?? 0) > 0}>
      <View style={{ marginHorizontal: 20 }}>
        <StyledText variant="h4">Recents</StyledText>
        <FlatList
          horizontal
          data={data}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingVertical: dimensions[2],
          }}
          renderItem={({ item }) => {
            const isSelected = selectedChatrooms.some((room) =>
              room.userIds.includes(item.internalShareMeta.shareWithUserId)
            );
            return (
              <RecentTile
                imageUrl={item.internalShareMeta.profilePhoto}
                isContact={!!item.externalShareMeta.contactNo}
                isSelected={isSelected}
                name={item.internalShareMeta.userName}
                onPress={() => {
                  toggleSelection(item);
                }}
              />
            );
          }}
        />
      </View>
    </Show>
  );
};

export default RecentSection;
