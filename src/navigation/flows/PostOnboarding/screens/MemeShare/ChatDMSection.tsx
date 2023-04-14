import { Show, StyledText } from '@components';
import { dimensions } from '@foundation';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';
import { AllChatRoom } from '@hooks/chatData/useChatListQuery/types';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { ChatShareTile } from './components/ChatShareTile';
import { FlatList } from 'react-native-gesture-handler';

const ChatDMSection = () => {
  const [selectedChatrooms, setSelectedChatrooms] = useState<AllChatRoom[]>([]);

  const { data, isLoading, isError } = useChatListQuery({
    chatListType: 'both',
    chatRoomType: 'both',
  });

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const toggleSelection = useCallback(
    (selectedChatroom) => {
      const isSelected = !!selectedChatrooms.find(
        (chatroom) => chatroom.chatRoomId === selectedChatroom.chatRoomId
      );

      if (isSelected) {
        setSelectedChatrooms((prevState) =>
          prevState.filter(
            (chatroom) => chatroom.chatRoomId !== selectedChatroom.chatRoomId
          )
        );
      } else {
        setSelectedChatrooms((prevState) => {
          return [...prevState, selectedChatroom];
        });
      }
    },
    [selectedChatrooms]
  );
  if (isLoading || isError) {
    return <View />;
  }
  return (
    <Show when={(data.length ?? 0) > 0}>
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
                    (chatroom) => chatroom.chatRoomId === item.chatRoomId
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
