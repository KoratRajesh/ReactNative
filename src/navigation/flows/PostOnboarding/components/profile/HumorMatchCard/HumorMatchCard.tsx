import { ReactNode } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import {
  BlurView,
  InfoIcon,
  OutlinedText,
  PageCarousel,
  Show,
  StyledText,
  ThunderBoltIcon,
} from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';
import { colors, dimensions, gridSystem } from '@foundation';

import type {
  ChipProps,
  FitTilesListProps,
  ImageModalProps,
  ImageTileProps,
  Props,
} from './types';

const MAX_VISIBLE_TILES = 3;
const SCREEN_WIDTH = Dimensions.get('screen').width;
const GRADIENT_BACKGROUND = [colors.white, '#EDF6FD'];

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
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const renderedTiles = matchReasons.map((reason, index) => {
    const showModal = () => openModal(index);

    return (
      <ImageTile
        key={reason.postId}
        source={reason.contentUrl}
        onPress={showModal}
      />
    );
  });

  const renderedSeeds = seedList.map((seed) => {
    return <Chip key={seed.id} label={seed.name} />;
  });

  return (
    <>
      <View style={[styles.parentWrapper, style]}>
        <LinearGradient colors={GRADIENT_BACKGROUND} style={styles.wrapper}>
          <View style={styles.contentWrapper}>
            {/* Score Row */}
            <Pressable
              style={styles.compatibilityRow}
              onPress={onInfoIconPress}
            >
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
                  <View style={styles.infoIconWrapper}>
                    <InfoIcon color={colors.black} size={dimensions[2.5]} />
                  </View>
                </View>
                <OutlinedText shadowVariant="sm" variant="h3">
                  {percent}%
                </OutlinedText>
              </View>

              <Image
                source={require('@images/schmoozed-you-matches-screen/humor-score-seal.webp')}
                style={styles.seal}
              />
            </Pressable>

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
                  when={matchReasons.length > MAX_VISIBLE_TILES}
                  fallback={
                    <FitTilesList list={matchReasons} onTilePress={openModal} />
                  }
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
        </LinearGradient>
      </View>
      <ImageModal
        imageList={matchReasons}
        isVisible={isModalOpen}
        visibleTileIndex={initialVisibleIndex}
        onClose={closeModal}
      />
    </>
  );
};

// Not available in design system at the time of this component's creation.
const Chip = ({ label }: ChipProps) => {
  return (
    <View style={styles.chip}>
      <StyledText style={styles.chipText} variant="c1-m">
        {label}
      </StyledText>
    </View>
  );
};

const FitTilesList = ({ list, onTilePress }: FitTilesListProps) => {
  const renderedTiles: ReactNode[] = [];
  for (
    let index = 0;
    index < Math.min(list.length, MAX_VISIBLE_TILES);
    index++
  ) {
    const matchReason = list[index];
    const tilePressHandler = () => onTilePress(index);

    renderedTiles.push(
      <ImageTile
        key={matchReason.postId}
        source={matchReason.contentUrl}
        onPress={tilePressHandler}
      />
    );
  }

  return <View style={styles.imageTileList}>{renderedTiles}</View>;
};

const ImageTile = ({ source, onPress }: ImageTileProps) => {
  return (
    <Pressable style={styles.imageTile} onPress={onPress}>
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
    </Pressable>
  );
};

const ImageModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
}: ImageModalProps) => {
  const carouselWidth =
    SCREEN_WIDTH - 2 * gridSystem.screenGrid.horizontalPadding;

  const renderedTiles = imageList.map(({ contentUrl }) => {
    return (
      <View key={contentUrl} style={styles.modalTileWrapper}>
        <ExpoImage
          blurRadius={75}
          contentFit="cover"
          source={contentUrl}
          style={styles.modalTileCover}
        />
        <ExpoImage
          contentFit="contain"
          source={contentUrl}
          style={styles.modalTileImage}
        />
      </View>
    );
  });

  return (
    <Modal transparent visible={isVisible} onRequestClose={onClose}>
      <View style={styles.modalWrapper}>
        <Pressable style={styles.modalBackgroundWrapper} onPress={onClose}>
          <BlurView style={styles.modalBackground} />
        </Pressable>
        <OutlinedText shadowVariant="sm" variant="h3-pro">
          You both swiped these memes
        </OutlinedText>
        <View style={styles.modalCarouselWrapper}>
          <PageCarousel
            bulletColor={colors.white}
            initialScrollIndex={visibleTileIndex}
            width={carouselWidth}
          >
            {renderedTiles}
          </PageCarousel>
        </View>
      </View>
    </Modal>
  );
};

export default HumorMatchCard;
