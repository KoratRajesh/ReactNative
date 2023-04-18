import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { Show, StyledText } from '@components';

import { RecentTile } from './components/RecentTile';
import { useRecentShareListQuery } from '@hooks';
import { RecentSectionPropType } from './types';
import { useCallback, useState } from 'react';
import { RecentlySharedUser } from '@types';

const RecentSection = ({ onChangeSelection }: RecentSectionPropType) => {
  const { data } = useRecentShareListQuery({});
  const [selectedUsers, setSelectedUsers] = useState<RecentlySharedUser[]>([]);
  const toggleSelection = useCallback(
    (selectedUser: RecentlySharedUser) => {
      onChangeSelection([...selectedUsers]);
      const isSelected = selectedUsers.some(
        (recentUser) => recentUser.id === selectedUser.id
      );

      if (isSelected) {
        setSelectedUsers((prevState) =>
          prevState.filter((user) => user.id !== selectedUser.id)
        );
      } else {
        setSelectedUsers((prevState) => [...prevState, selectedUser]);
      }
    },
    [selectedUsers, onChangeSelection]
  );

  return (
    <Show when={(data?.length ?? 0) > 0}>
      <View>
        <StyledText variant="c1-m">Recents</StyledText>
        <FlashList
          horizontal
          data={data}
          estimatedItemSize={10}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            return (
              <RecentTile
                imageUrl={item.profileUrl}
                isContact={!!item.contactNo}
                name={item.userName}
                isSelected={
                  selectedUsers.filter((user) => item.id === user.id).length > 0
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

export default RecentSection;
