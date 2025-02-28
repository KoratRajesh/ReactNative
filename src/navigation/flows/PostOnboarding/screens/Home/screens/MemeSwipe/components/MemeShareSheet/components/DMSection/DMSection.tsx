import { Dimensions, Pressable, View } from 'react-native';
import { ForwardIcon, SearchIcon, Show, StyledText } from '@components';
import SelectablePersonTile from '../SelectablePersonTile';
import { useUserDetailsQuery } from '@hooks';
import styles from './styles';
import type { Props } from './types';
import { useCallback } from 'react';
import { FlatList } from 'react-native-gesture-handler';
import { colors } from '@foundation';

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
          maxHeight: Dimensions.get('screen').height * 0.9 - 310,
          paddingBottom: 40,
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
