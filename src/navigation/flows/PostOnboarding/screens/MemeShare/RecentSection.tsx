import { View } from 'react-native';
import { Show, StyledText } from '@components';
import { RecentTile } from './components/RecentTile';
import { useRecentShareListQuery } from '@hooks';
import { useCallback, useState } from 'react';
import { RecentlySharedUser } from '@types';
import { dimensions } from '@foundation';
import { FlatList } from 'react-native-gesture-handler';

const RecentSection = () => {
  const { data } = useRecentShareListQuery({});
  const [selectedUsers, setSelectedUsers] = useState<RecentlySharedUser[]>([]);

  const toggleSelection = useCallback(
    (item: RecentlySharedUser) => {
      const isSelected = selectedUsers.some(
        (user) =>
          user.internalShareMeta.shareWithUserId ===
          item.internalShareMeta.shareWithUserId
      );
      if (isSelected) {
        setSelectedUsers((prevState) =>
          prevState.filter(
            (user) =>
              user.internalShareMeta.shareWithUserId !==
              item.internalShareMeta.shareWithUserId
          )
        );
      } else {
        setSelectedUsers((prevState) => [...prevState, item]);
      }
    },
    [selectedUsers]
  );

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
            const isSelected = selectedUsers.some(
              (user) =>
                user.internalShareMeta.shareWithUserId ===
                item.internalShareMeta.shareWithUserId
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
