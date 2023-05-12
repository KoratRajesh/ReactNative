import { Show, StyledText } from '@components';
import { dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { useCallback, useContext } from 'react';
import { View } from 'react-native';
import { ChatShareTile } from './components/ChatShareTile';
import { FlatList } from 'react-native-gesture-handler';
import { MemeSheetContext } from './providers/ShareProvider';
import { AllChatRoom } from '@hooks/chatData/useChatListQuery/types';
type IParams = {
  data: AllChatRoom[] | undefined;
  isLoading: boolean;
  isError: boolean;
};
const ChatDMSection = ({ data, isError, isLoading }: IParams) => {
  const { selectedChatrooms, setSelectedChatrooms } =
    useContext(MemeSheetContext);

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const toggleSelection = useCallback(
    (selectedChatroom: AllChatRoom) => {
      const isSelected = !!selectedChatrooms.find(
        (room) => room.chatRoomId === selectedChatroom.chatRoomId
      );

      if (isSelected) {
        setSelectedChatrooms((prevState) =>
          prevState.filter(
            (room) => room.chatRoomId !== selectedChatroom.chatRoomId
          )
        );
      } else {
        setSelectedChatrooms((prevState) => {
          return [
            ...prevState,
            {
              chatRoomId: selectedChatroom.chatRoomId,
              userIds: selectedChatroom.userIds,
            },
          ];
        });
      }
    },
    [selectedChatrooms, setSelectedChatrooms]
  );
  if (isLoading || isError) {
    return <View />;
  }
  return (
    <Show when={(data?.length ?? 0) > 0}>
      <View>
        <StyledText
          variant="h4"
          style={{
            marginLeft: dimensions[4],
          }}
        >
          Schmooze DM&apos;s
        </StyledText>
        <FlatList
          data={data}
          keyExtractor={(item) => item.chatRoomId}
          renderItem={({ item }) => {
            const otherUserDetails = item.userList.find(
              (user) => user.userId !== userId
            );

            return (
              <ChatShareTile
                imageUrl={otherUserDetails?.profilePicUrl ?? ''}
                name={otherUserDetails?.firstName ?? ''}
                isSelected={
                  selectedChatrooms.filter(
                    (room) => room.chatRoomId === item.chatRoomId
                  ).length > 0
                }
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

export default ChatDMSection;
