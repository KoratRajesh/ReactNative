import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { StyleSheet, View, Dimensions } from 'react-native';
import { memo, useMemo, useCallback } from 'react';
import { Profile } from '@api/v3/matches/types';
import { MemeInsight } from '@api/v2/meme-insights/types';
import FastImage from '@d11/react-native-fast-image';
import ProfileCard from './ProfileCard';
import MatchMakerInsightCard from './MatchMakerInsightCard';

interface Props {
  profiles?: Profile[];
  onPressProfile: (profile: Profile) => void;
  insight?: MemeInsight | null;
  onPressLike: (insight: MemeInsight) => void;
  onPressUnlike: (insight: MemeInsight) => void;
  onPressInsight: (insight: MemeInsight) => void;
  onPressShare: (insight: MemeInsight) => void;
  isHideLikeAndUnlike: boolean;
}

const GAP = 16;
const HORIZONTAL_PADDING = 20;
const screenWidth = Dimensions.get('window').width;
const CARD_WIDTH = (screenWidth - HORIZONTAL_PADDING * 2 - GAP * 2) / 3;

const ViewAllCategoryProfiles = ({
  profiles,
  onPressProfile,
  insight,
  onPressLike,
  onPressUnlike,
  onPressInsight,
  onPressShare,
  isHideLikeAndUnlike,
}: Props) => {
  const insightHeader = useMemo(
    () => (
      <View style={styles.headerContainer}>
        {insight?.graphic ? (
          <FastImage
            resizeMode="contain"
            source={{ uri: insight.graphic }}
            style={styles.graphicIcon}
          />
        ) : null}
        <MatchMakerInsightCard
          insight={insight}
          isHideLikeAndUnlike={isHideLikeAndUnlike}
          variant="expanded"
          onPress={onPressInsight}
          onPressLike={onPressLike}
          onPressShare={onPressShare}
          onPressUnlike={onPressUnlike}
        />
      </View>
    ),
    [
      insight,
      onPressLike,
      onPressUnlike,
      onPressInsight,
      onPressShare,
      isHideLikeAndUnlike,
    ]
  );

  const renderItem = useCallback(
    ({ item }: { item: Profile }) => (
      <ProfileCard profile={item} width={CARD_WIDTH} onPress={onPressProfile} />
    ),
    [onPressProfile]
  );

  return (
    <BottomSheetFlatList
      ListHeaderComponent={insightHeader}
      columnWrapperStyle={styles.columnWrapper}
      contentContainerStyle={styles.listContent}
      data={profiles}
      initialNumToRender={12}
      keyExtractor={(item) => item.userId.toString()}
      numColumns={3}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  columnWrapper: {
    gap: GAP,
    justifyContent: 'flex-start',
  },
  graphicIcon: {
    height: 36,
    left: 20,
    position: 'absolute',
    top: -28,
    width: 46,
    zIndex: 1,
  },
  headerContainer: {
    paddingBottom: 16,
    paddingTop: 28,
  },
  listContent: {
    paddingBottom: 40,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
});

export default memo(ViewAllCategoryProfiles);
