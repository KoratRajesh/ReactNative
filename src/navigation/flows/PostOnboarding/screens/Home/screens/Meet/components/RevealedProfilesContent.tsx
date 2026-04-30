import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { StyleSheet, View, Dimensions } from 'react-native';
import { memo, useMemo } from 'react';
import { Profile } from '@api/v3/matches/types';
import { MemeInsight } from '@api/v2/meme-insights/types';
import FastImage from '@d11/react-native-fast-image';
import ProfileCard from './ProfileCard';
import MatchMakerInsightCard from './MatchMakerInsightCard';

interface Props {
  profiles?: Profile[];
  onPressProfile: (profile: Profile) => void;
  insight?: MemeInsight | null;
  onPressLike: (id: number) => void;
  onPressUnlike: (id: number) => void;
  onPressInsight: (id: number) => void;
  onPressShare: (insight: MemeInsight) => void;
}

const GAP = 16;
const HORIZONTAL_PADDING = 20;
const screenWidth = Dimensions.get('window').width;
const CARD_WIDTH = (screenWidth - HORIZONTAL_PADDING * 2 - GAP * 2) / 3;

const RevealedProfilesContent = ({
  profiles,
  onPressProfile,
  insight,
  onPressLike,
  onPressUnlike,
  onPressInsight,
  onPressShare,
}: Props) => {
  const insightHeader = useMemo(
    () => (
      <View>
        <FastImage
          resizeMode="contain"
          source={{ uri: insight?.graphic ?? '' }}
          style={styles.graphicIcon}
        />
        <MatchMakerInsightCard
          insight={insight}
          variant="expanded"
          onPress={onPressInsight}
          onPressLike={onPressLike}
          onPressShare={onPressShare}
          onPressUnlike={onPressUnlike}
        />
      </View>
    ),
    [insight, onPressLike, onPressUnlike, onPressInsight, onPressShare]
  );

  return (
    <BottomSheetScrollView
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerContainer}>{insightHeader}</View>
      <View style={styles.gridContainer}>
        {profiles?.map((item, index) => (
          <ProfileCard
            key={item.userId + index}
            profile={item}
            width={CARD_WIDTH}
            onPress={onPressProfile}
          />
        ))}
      </View>
    </BottomSheetScrollView>
  );
};

const styles = StyleSheet.create({
  graphicIcon: {
    height: 36,
    left: 20,
    position: 'absolute',
    top: -28,
    width: 46,
    zIndex: 1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    justifyContent: 'flex-start',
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

export default memo(RevealedProfilesContent);
