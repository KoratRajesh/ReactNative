import { ReactNode } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';

import {
  InfoIcon,
  InnerShadowView,
  OutlinedText,
  Show,
  StyledText,
  ThunderBoltIcon,
} from '../../../oasis';

import styles from './styles';
import { colors, dimensions, innerShadows } from '@foundation';

import type {
  ChipProps,
  FitTilesListProps,
  ImageTileProps,
  Props,
} from './types';

const MAX_VISIBLE_TILES = 3;

const HumorMatchCard = ({
  matchPicUrl,
  matchReasons,
  percent,
  seedList,
  selfPicUrl,
  style,
  hasIceBreaker = false,
  onInfoIconPress,
}: Props) => {
  const renderedSeeds = seedList.map((seed) => {
    return <Chip key={seed.id} label={seed.name} />;
  });

  const renderedTiles = matchReasons.map((reason) => {
    return <ImageTile key={reason.postId} source={reason.contentUrl} />;
  });

  return (
    <InnerShadowView
      shadowOffset={innerShadows['xs']}
      style={{ ...styles.wrapper, ...style }}
    >
      <View style={styles.contentWrapper}>
        {/* Score Row */}
        <View style={styles.compatibilityRow}>
          <View style={styles.avatarRow}>
            <ExpoImage source={selfPicUrl} style={styles.avatar} />
            <ExpoImage
              source={matchPicUrl}
              style={[styles.avatar, styles.rightAvatar]}
            />
          </View>

          <View style={styles.humorScoreWrapper}>
            <View style={styles.titleWrapper}>
              <StyledText variant="b2-m">Humor score</StyledText>
              <Pressable
                style={styles.infoIconWrapper}
                onPress={onInfoIconPress}
              >
                <InfoIcon color={colors.black} size={dimensions[2.5]} />
              </Pressable>
            </View>
            <OutlinedText shadowVariant="sm" variant="h3">
              {percent}%
            </OutlinedText>
          </View>

          <Image
            source={require('@images/match-recommendation-screen/humor-score-seal.webp')}
            style={styles.seal}
          />
        </View>

        {/* Vibe Badges */}
        <Show when={seedList.length > 0}>
          <View style={styles.vibeSection}>
            <StyledText style={styles.sectionText} variant="b2-b">
              You both vibe on
            </StyledText>

            <View style={styles.chipRowWrapper}>
              <ScrollView
                horizontal
                contentContainerStyle={styles.chipRow}
                showsHorizontalScrollIndicator={false}
                style={styles.chipList}
              >
                {renderedSeeds}
              </ScrollView>
            </View>
          </View>
        </Show>

        {/* Common Memes */}
        <Show when={matchReasons.length > 0}>
          <View style={styles.vibeSection}>
            <View style={styles.sectionTextWrapper}>
              <Show when={hasIceBreaker}>
                <ThunderBoltIcon
                  color={colors.black}
                  fillColor={colors.tidalGreen}
                  size={dimensions[3]}
                />
              </Show>
              <StyledText style={styles.sectionText} variant="b2-b">
                You both swiped these memes
              </StyledText>
            </View>

            <Show
              fallback={<FitTilesList list={matchReasons} />}
              when={matchReasons.length > MAX_VISIBLE_TILES}
            >
              <View style={styles.imageTileListWrapper}>
                <ScrollView
                  horizontal
                  contentContainerStyle={styles.chipRow}
                  showsHorizontalScrollIndicator={false}
                  style={styles.chipList}
                >
                  {renderedTiles}
                </ScrollView>
              </View>
            </Show>
          </View>
        </Show>
      </View>
    </InnerShadowView>
  );
};

// Not available in design system at the time of this component's creation.
const Chip = ({ label }: ChipProps) => {
  return (
    <View style={styles.chip}>
      <StyledText variant="c1-m">{label}</StyledText>
    </View>
  );
};

const FitTilesList = ({ list }: FitTilesListProps) => {
  const renderedTiles: ReactNode[] = [];
  for (
    let index = 0;
    index < Math.min(list.length, MAX_VISIBLE_TILES);
    index++
  ) {
    const matchReason = list[index];

    renderedTiles.push(
      <ImageTile key={matchReason.postId} source={matchReason.contentUrl} />
    );
  }

  return <View style={styles.imageTileList}>{renderedTiles}</View>;
};

const ImageTile = ({ source }: ImageTileProps) => {
  return (
    <View style={styles.imageTile}>
      <ExpoImage
        blurRadius={50}
        contentFit="cover"
        source={source}
        style={styles.imageTileBackground}
      />
      <ExpoImage
        contentFit="contain"
        source={source}
        style={styles.imageTileContent}
      />
    </View>
  );
};

export default HumorMatchCard;
