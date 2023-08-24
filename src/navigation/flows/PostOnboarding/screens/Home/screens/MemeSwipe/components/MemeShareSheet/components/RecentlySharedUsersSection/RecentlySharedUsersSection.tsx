import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import { Show, StyledText } from '@components';
import RecentlySharedUserTile from './RecentlySharedUserTile';

import { useRecentlySharedUserListQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const RecentlySharedUsersSection = ({ selectedUsers, onSelect }: Props) => {
  const { data: recentlySharedUserList } = useRecentlySharedUserListQuery();
  return (
    <Show when={(recentlySharedUserList?.length ?? 0) > 0}>
      <View style={styles.wrapper}>
        <StyledText variant="h4">Recents</StyledText>
        <FlatList
          horizontal
          contentContainerStyle={styles.listWrapper}
          data={recentlySharedUserList}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            const isSelected = selectedUsers.has(
              item.internalShareMeta.shareWithUserId
            );
            const toggleSelection = () => onSelect(item);
            const isPhoneContact = item.externalShareMeta.sharePlatformId == 1;
            const name = isPhoneContact
              ? item.externalShareMeta.contactName.split(' ')[0]
              : item.internalShareMeta.userName;

            return (
              <RecentlySharedUserTile
                imageUrl={item.internalShareMeta.profilePhoto}
                isPhoneContact={isPhoneContact}
                isSelected={isSelected}
                name={name}
                onPress={toggleSelection}
              />
            );
          }}
        />
      </View>
    </Show>
  );
};

export default RecentlySharedUsersSection;
