import {
  BackIcon,
  BottomSheet,
  BottomSheetRef,
  Divider,
  IconButton,
  SearchBar,
  StyledText,
} from '@components';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';
import { forwardRef, useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { FlashList } from '@shopify/flash-list';
import { dimensions } from '@foundation';
import { ChatShareTile } from '../components';
import styles from './styles';
import { AllChatRoom } from '@hooks/chatData/useChatListQuery/types';
import { SearchChatlistProps } from './types';
const SearchChatlistBottomSheet = forwardRef<
  BottomSheetRef,
  SearchChatlistProps
>((props: SearchChatlistProps, ref) => {
  return (
    <BottomSheet ref={ref}>
      <BottomSheetContent onPressBack={props.onPressBack} />
    </BottomSheet>
  );
});

const BottomSheetContent = ({ onPressBack }: SearchChatlistProps) => {
  const [searchText, setSearchText] = useState('');
  const [selectedChatrooms, setSelectedChatrooms] = useState<AllChatRoom[]>([]);

  const { data = [] } = useChatListQuery({
    chatListType: 'both',
    chatRoomType: 'both',
  });

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const inputChangeHandler = (text: string) => {
    if (text.length === 0) {
      setSearchText('');
    } else {
      setSearchText(text);
    }
  };

  const toggleSelection = (selectedChatroom: AllChatRoom) => {
    if (selectedChatroom) {
      const isSelected = selectedChatrooms.some(
        (chatroom) => chatroom.chatRoomId === selectedChatroom.chatRoomId
      );

      if (isSelected) {
        setSelectedChatrooms((prevState) =>
          prevState.filter(
            (chatroom) => chatroom.chatRoomId !== selectedChatroom.chatRoomId
          )
        );
      } else {
        setSelectedChatrooms((prevState) => [...prevState, selectedChatroom]);
      }
    }
  };

  const filteredData =
    (searchText.length > 0
      ? data?.filter((chatRoom) => {
          const otherUser = chatRoom.userList.find(
            (userData) => userData.userId !== userId
          );
          return otherUser?.firstName
            .toLowerCase()
            .includes(searchText.toLowerCase());
        })
      : data) ?? [];

  return (
    <View>
      <View style={styles.navBar}>
        <IconButton icon={<BackIcon />} onPress={onPressBack} />
        <Image
          source={require('@assets/images/meme-swipe-screen/text-square.webp')}
          style={styles.iMessageImage}
        />
        <StyledText variant="h4">Share via imessage</StyledText>
      </View>
      <SearchBar onChangeText={inputChangeHandler} />
      <FlashList
        ItemSeparatorComponent={Divider}
        data={filteredData}
        estimatedItemSize={dimensions[16]}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const otherUser = item.userList.find(
            (user) => user.userId !== userId
          );

          return (
            <ChatShareTile
              imageUrl={otherUser?.profilePicUrl ?? ''}
              isSelected={selectedChatrooms.includes(item)}
              name={otherUser?.firstName ?? ''}
              onPress={() => {
                toggleSelection(item);
              }}
            />
          );
        }}
      />
    </View>
  );
};

export default SearchChatlistBottomSheet;
