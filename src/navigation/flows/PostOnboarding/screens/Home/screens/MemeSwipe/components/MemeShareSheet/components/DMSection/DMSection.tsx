import { View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';

import { Show, StyledText } from '@components';
import SelectablePersonTile from '../SelectablePersonTile';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const DMSection = ({ chatList, children, selectedRooms, onSelect }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  return (
    <Show
      when={chatList.length > 0}
      fallback={
        <View style={[styles.footerWrapper, { paddingHorizontal: 20 }]}>
          {children}
        </View>
      }
    >
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h4">Schmooze DM&apos;s</StyledText>
        </View>
        <BottomSheetFlatList
          contentContainerStyle={styles.listWrapper}
          data={chatList}
          keyExtractor={(item) => item.chatRoomId}
          ListFooterComponent={
            <View style={styles.footerWrapper}>{children}</View>
          }
          renderItem={({ item }) => {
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
          }}
        />
      </View>
    </Show>
  );
};

export default DMSection;
