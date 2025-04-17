import { ForwardIcon, SearchIcon, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import { FlatList } from 'react-native-gesture-handler';
import type { Props } from './types';
import SelectablePersonTile from '../SelectablePersonTile';
import { colors } from '@foundation';
import styles from './styles';
import { useCallback } from 'react';
import { useUserDetailsQuery } from '@hooks';

const DMSection = ({
  chatList,
  selectedRooms,
  onSelect,
  onPressSearch,
  totalCount,
}: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const renderItem = useCallback(
    ({ item }) => {
      const isSelected = selectedRooms.has(item.chatRoomId);
      const otherUserDetails = item.userList.find(
        (user) => user.userId !== userId
      );
      const toggleSelection = () => onSelect(item);
      return (
        <SelectablePersonTile
          imageUrl={otherUserDetails?.profilePicUrl ?? ''}
          isSelected={isSelected}
          name={otherUserDetails?.firstName ?? ''}
          showSelection={selectedRooms.size > 0}
          onPress={toggleSelection}
        />
      );
    },
    [onSelect, selectedRooms, userId]
  );
  return (
    <Show when={chatList.length > 0}>
      <View
        style={{
          overflow: 'hidden',
          marginVertical: 20,
        }}
      >
        <View style={styles.wrapper}>
          <View style={styles.headerWrapper}>
            <StyledText variant="h4">DM&apos;s</StyledText>
            <Show when={totalCount > 10}>
              <Pressable style={{ padding: 2 }} onPress={onPressSearch}>
                <SearchIcon color={colors.primary.yaleBlue} size={20} />
              </Pressable>
            </Show>
          </View>
          <FlatList
            horizontal
            contentContainerStyle={styles.listWrapper}
            data={chatList}
            keyExtractor={(item) => item.chatRoomId}
            renderItem={renderItem}
            showsHorizontalScrollIndicator={false}
            ListFooterComponent={
              totalCount > 10 ? (
                <Pressable
                  style={styles.moreButtonWrap}
                  onPress={onPressSearch}
                >
                  <View style={styles.moreButton}>
                    <ForwardIcon
                      color={colors.primary.yaleBlue}
                      size={16}
                      strokeWidth={2.2}
                    />
                  </View>
                  <StyledText style={styles.seeAllText} variant="c1-m">
                    See all
                  </StyledText>
                </Pressable>
              ) : null
            }
          />
        </View>
      </View>
    </Show>
  );
};
export default DMSection;
