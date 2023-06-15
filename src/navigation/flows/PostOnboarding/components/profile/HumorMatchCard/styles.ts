import { Platform, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const BORDER_RADIUS = borderRadii['2xs'];
const BORDER_WIDTH = borderWidths['normal'];
const CHIP_BORDER_COLOR = '#CDE090';
const CHIP_TEXT_COLOR = '#718633';
const HUMOR_SCORE_TILE_COLOR = '#C8E6F9';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1 / 1,
    borderColor: colors.titanPurple,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thicker'],
    height: dimensions[11],
  },
  avatarRow: {
    flexDirection: 'row',
    width: dimensions[19],
  },
  chip: {
    backgroundColor: colors.tidalGreen,
    borderColor: CHIP_BORDER_COLOR,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  chipList: { overflow: 'visible' },
  chipRow: {
    alignSelf: 'center',
    gap: dimensions[2],
    overflow: 'visible',
  },
  chipRowWrapper: { height: dimensions[6] },
  chipText: { color: CHIP_TEXT_COLOR },
  compatibilityRow: {
    alignItems: 'center',
    backgroundColor: HUMOR_SCORE_TILE_COLOR,
    borderRadius: borderRadii['3xl'],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[5],
  },
  humorScoreWrapper: {
    flex: 1,
    flexWrap: 'wrap',
    gap: dimensions[0.5],
  },
  imageTile: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.white,
    borderColor: colors.white,
    borderRadius: BORDER_RADIUS,
    borderWidth: BORDER_WIDTH,
    height: '100%',
  },
  imageTileBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: BORDER_RADIUS - BORDER_WIDTH,
  },
  imageTileContent: {
    borderRadius: BORDER_RADIUS - BORDER_WIDTH,
    flex: 1,
  },
  imageTileList: {
    aspectRatio: 3 / 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    width: '100%',
  },
  imageTileListWrapper: {
    aspectRatio: 16 / 5,
    width: '100%',
  },
  infoIconWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.comicYellow,
    borderRadius: borderRadii['full'],
    width: dimensions[2.5],
  },
  modalBackground: { flex: 1 },
  modalBackgroundWrapper: { ...StyleSheet.absoluteFillObject },
  modalCarouselWrapper: {
    aspectRatio: 4 / 5,
    width: '100%',
  },
  modalTileCover: { ...StyleSheet.absoluteFillObject },
  modalTileImage: { flex: 1 },
  modalTileWrapper: {
    borderRadius: borderRadii['lg'],
    flex: 1,
    overflow: 'hidden',
  },
  modalWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  parentWrapper: {
    borderRadius: borderRadii['lg'],
    shadowColor: Platform.select({
      ios: colors.black + convertBase100ToHex(25),
      android: colors.black + convertBase100ToHex(70),
    }),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  rightAvatar: { transform: [{ translateX: -dimensions[3] }] },
  seal: {
    aspectRatio: 1 / 1,
    width: dimensions[10],
  },
  sectionText: { color: colors.onyx },
  sectionTextWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  vibeSection: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  wrapper: {
    borderRadius: borderRadii['lg'],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
  },
});

export default styles;
