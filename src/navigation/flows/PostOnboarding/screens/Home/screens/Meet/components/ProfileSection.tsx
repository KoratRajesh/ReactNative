import { FlatList, StyleSheet, View, ViewToken } from 'react-native';
import { memo, useCallback, useRef } from 'react';
import ProfileCard from './ProfileCard';
import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Profile } from '@api/v3/matches/types';

interface Props {
  totalCount: number;
  title: string;
  profiles: Profile[];
  onPressProfile: (profile: Profile) => void;
  onProfileVisible: (id: number) => void;
}

const ProfileSection = ({
  title,
  profiles,
  onPressProfile,
  onProfileVisible,
}: Props) => {
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 1,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      viewableItems.forEach(({ item }: { item: Profile }) => {
        if (item) {
          onProfileVisible(item.userId);
        }
      });
    },
    [onProfileVisible]
  );

  const renderItem = useCallback(
    ({ item }: { item: Profile }) => (
      <ProfileCard profile={item} onPress={onPressProfile} />
    ),
    [onPressProfile]
  );

  const keyExtractor = useCallback(
    (item: Profile) => item.firstName.toString() + item.userId,
    []
  );

  return (
    <View style={styles.container}>
      <StyledText style={styles.title} variant="b1">
        {title}
      </StyledText>
      <FlatList
        horizontal
        contentContainerStyle={styles.listContent}
        data={profiles}
        initialNumToRender={5}
        keyExtractor={keyExtractor}
        maxToRenderPerBatch={5}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        viewabilityConfig={viewabilityConfig}
        windowSize={5}
        onViewableItemsChanged={onViewableItemsChanged}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: dimensions[5],
  },
  listContent: {
    paddingHorizontal: dimensions[5],
  },
  title: {
    color: colors.typography.typoSecondary,
    paddingHorizontal: dimensions[5],
  },
});

export default memo(ProfileSection);
