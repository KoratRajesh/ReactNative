import { FlatList, StyleSheet, View } from 'react-native';
import { memo, useCallback } from 'react';
import ProfileCard from './ProfileCard';
import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Profile } from '@api/v3/matches/types';

interface Props {
  totalCount: number;
  title: string;
  profiles: Profile[];
  onPressProfile: (profile: Profile) => void;
}

const ProfileSection = ({ title, profiles, onPressProfile }: Props) => {
  const renderItem = useCallback(
    ({ item }: { item: Profile }) => (
      <ProfileCard profile={item} onPress={onPressProfile} />
    ),
    [onPressProfile]
  );

  const keyExtractor = useCallback(
    (item: Profile) => item.firstName.toString(),
    []
  );

  return (
    <View style={styles.container}>
      <StyledText style={styles.title}>{title}</StyledText>
      <FlatList
        horizontal
        contentContainerStyle={styles.listContent}
        data={profiles}
        initialNumToRender={5}
        keyExtractor={keyExtractor}
        maxToRenderPerBatch={5}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        windowSize={5}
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
    color: colors.background.arcticBlue,
    paddingHorizontal: dimensions[5],
  },
});

export default memo(ProfileSection);
