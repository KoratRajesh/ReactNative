import { useEffect, useMemo, useReducer } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { Show, StyledText } from '@components';
import EmptyNewMatchTile from '../EmptyNewMatchTile';
import NewMatchTile from '../NewMatchTile';

import { useChatListQuery, useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { ChatListScreenNavigationProp } from '../../../../types';
import { FlatList } from 'react-native-gesture-handler';

const NewMatchesSection = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { data } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const isEmpty = data ? data.length === 0 : true;
  const dataToRender = useMemo(() => {
    if (!data || !selfUserId) return [1, 2, 3]; // To show 3 empty tiles
    return data;
  }, [data, selfUserId]);

  const renderItem = ({ item }) => {
    if (isEmpty) {
      return <EmptyNewMatchTile />;
    }
    const chatRoomDetails = item;
    const matchDetails = chatRoomDetails.userList.find(
      (userData) => userData.userId !== selfUserId
    );

    if (!matchDetails) {
      return null;
    }

    const navigateToChatScreen = () => {
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: item.chatRoomId,
          lastMessage: item.lastMessageDetails,
        },
      });
    };

    return (
      <NewMatchTile
        key={matchDetails.userId}
        createdAt={chatRoomDetails.createdOn}
        name={matchDetails.firstName}
        profilePicUrl={matchDetails.profilePicUrl}
        onPress={navigateToChatScreen}
      />
    );
  };

  // To update the displayed timer whenever the user comes to the same screen.
  const [, rerender] = useReducer((value) => !value, false);
  useFocusEffect(rerender);

  // To update the displayed timer after every half hour.
  useEffect(() => {
    const intervalId = setInterval(rerender, 30 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <Show when={(data?.length ?? 0) > 0}>
      <View style={styles.wrapper}>
        <View style={styles.headingWrapper}>
          <View style={styles.titleWrapper}>
            <StyledText style={styles.heading} variant="h4">
              {`New Matches ` + (data ? `(` + data?.length + `)` : '')}
            </StyledText>
            {/* <Show when={isChatAvailable}> */}
            {/* <View style={styles.countBadge}> */}
            {/* <StyledText variant="c1-m">{chatList?.length}</StyledText> */}
            {/* </View> */}
            {/* </Show> */}
          </View>
          <StyledText style={styles.subHeading} variant="b2-m">
            Make your move before time runs out
          </StyledText>
        </View>
        <View style={styles.listWrapper}>
          <FlatList
            horizontal
            bounces={false}
            contentContainerStyle={styles.list}
            data={dataToRender}
            renderItem={renderItem}
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </View>
    </Show>
  );
};

export default NewMatchesSection;
