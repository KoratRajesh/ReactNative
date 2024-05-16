import { Dimensions, View } from 'react-native';
import { ArrowIcon, Show, StyledText, TextButton } from '@components';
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
            <StyledText variant="h4">Schmooze DM&apos;s</StyledText>
            <Show when={totalCount > 10}>
              <TextButton
                icon={<ArrowIcon color={colors._newColors.primary.yaleBlue} />}
                label="Search"
                onPress={onPressSearch}
              />
            </Show>
          </View>
          <FlatList
            contentContainerStyle={styles.listWrapper}
            data={chatList}
            keyExtractor={(item) => item.chatRoomId}
            renderItem={renderItem}
          />
        </View>
      </View>
    </Show>
  );
};
export default DMSection;
