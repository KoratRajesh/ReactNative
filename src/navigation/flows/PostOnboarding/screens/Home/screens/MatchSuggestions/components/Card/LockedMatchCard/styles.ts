import { Platform, StyleSheet } from 'react-native';

import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  outerShadows,
  textVariants,
} from '@foundation';

import { convertBase100ToHex } from '@utils';

const AVATAR_SIZE = dimensions[7];
const BAR_HEIGHT = dimensions[8];
const BAR_WRAPPER_HEIGHT = dimensions[10.5];
const BAR_LABEL_GAP = dimensions[2.5] - (BAR_WRAPPER_HEIGHT - BAR_HEIGHT) / 2;
const CARD_RADIUS = borderRadii['lg'];
const PERCENT_MARKER_TEXT_WIDTH = dimensions[10];

const styles = StyleSheet.create({
  avatar: {
    borderRadius: borderRadii['full'],
    flex: 1,
  },
  avatarContainer: {
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    right: -AVATAR_SIZE / 2,
  },
  avatarWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.aquamarineGreen,
    borderRadius: borderRadii['full'],
    height: AVATAR_SIZE,
    padding: dimensions[0.5],
  },
  bar: {
    height: BAR_HEIGHT,
    width: '100%',
  },
  barEnd: {
    aspectRatio: 1 / 1,
    borderRadius: BAR_HEIGHT,
    width: BAR_HEIGHT,
  },
  barIndicator: {
    backgroundColor: colors.aquamarineGreen,
    height: BAR_HEIGHT,
    zIndex: 1,
  },
  barLeftEnd: {
    backgroundColor: colors.aquamarineGreen,
    left: 0,
    position: 'absolute',
  },
  barMarker: {
    backgroundColor: colors.aquamarineGreen,
    height: BAR_WRAPPER_HEIGHT,
    width: dimensions[0.5],
  },
  barMarkerWrapper: {
    left: '75%',
    position: 'absolute',
  },
  barMinFillIndicator: {
    backgroundColor: colors.aquamarineGreen + convertBase100ToHex(25),
    borderBottomLeftRadius: BAR_HEIGHT / 2,
    borderTopLeftRadius: BAR_HEIGHT / 2,
    height: BAR_HEIGHT,
    left: 0,
    position: 'absolute',
    width: '75%',
  },
  barPercentText: {
    bottom: -(textVariants['c1-m'].lineHeight + BAR_LABEL_GAP),
    left: '100%',
    position: 'absolute',
    textAlign: 'center',
    transform: [{ translateX: -PERCENT_MARKER_TEXT_WIDTH / 2 }],
    width: PERCENT_MARKER_TEXT_WIDTH,
  },
  barRect: {
    backgroundColor: colors.white,
    height: BAR_HEIGHT,
    justifyContent: 'center',
    left: BAR_HEIGHT / 2,
    position: 'absolute',
    right: BAR_HEIGHT / 2,
  },
  barRightEnd: {
    backgroundColor: colors.white,
    position: 'absolute',
    right: 0,
  },
  barSection: {
    gap: BAR_LABEL_GAP,
    width: '100%',
  },
  barText: { color: colors.white },
  barWrapper: {
    height: BAR_WRAPPER_HEIGHT,
    justifyContent: 'center',
    width: '100%',
  },
  caption: {
    color: colors.vampireBlack,
    textAlign: 'center',
  },
  captionWrapper: {
    backgroundColor: colors.coolMint2,
    borderRadius: borderRadii['xs'],
    padding: dimensions[2],
  },
  contentCard: {
    alignItems: 'center',
    backgroundColor: colors.white + convertBase100ToHex(35),
    borderRadius: borderRadii['sm'],
    bottom: dimensions[4],
    gap: dimensions[2],
    left: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
    position: 'absolute',
    right: dimensions[4],
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: CARD_RADIUS,
  },
  title: { color: colors.white },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: CARD_RADIUS,
    flex: 1,
    gap: dimensions[11],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    ...Platform.select({
      android: {
        elevation: 5,
        overflow: 'hidden',
        shadowColor: colors.black,
      },
      ios: {
        shadowColor: colors.black + convertBase100ToHex(32),
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: outerShadows.popUpCards.x,
        },
        shadowOpacity: 1,
      },
    }),
  },
});

export default styles;
