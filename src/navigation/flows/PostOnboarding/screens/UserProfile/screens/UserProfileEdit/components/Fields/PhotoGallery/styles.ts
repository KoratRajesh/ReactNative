import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const TILE_ASPECT_RATIO = 203 / 280;
const styles = StyleSheet.create({
  blackBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(80),
  },
  bottomSheet: {
    backgroundColor: colors.common.white,
    flexDirection: 'column',
    gap: dimensions[5],
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
  },
  buttonWrapper: {
    bottom: 24,
    left: 0,
    minHeight: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    right: 0,
  },
  captionText: {
    color: colors.monoVariants.chillGrey_3,
    paddingBottom: 28,
  },
  captionView: {
    backgroundColor: colors.common.black,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    justifyContent: 'center',
    padding: dimensions[3],
    width: Dimensions.get('window').width - 40,
  },
  carouselAddCardWrapper: {
    alignItems: 'center',
    aspectRatio: TILE_ASPECT_RATIO,
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    justifyContent: 'center',
    paddingTop: dimensions[2],
    width: 203,
  },
  carouselCard: {
    flex: 1,
  },
  carouselCardWrapper: {
    aspectRatio: TILE_ASPECT_RATIO,
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.thin,
    flex: 1,
    overflow: 'hidden',
    width: 203,
  },
  carouselContentCardName: { color: colors.typography.vampireBlack },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
  },
  deleteOption: { color: colors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    height: stroke['md'],

    marginHorizontal: dimensions[5],
  },
  heading: { color: colors.typography.vampireBlack },
  imageWrap: StyleSheet.absoluteFillObject,
  innerWrapper: {
    flexDirection: 'column',
    gap: dimensions[6],
  },
  listContent: {
    gap: 17,
    paddingHorizontal: dimensions[5],
  },
  mainTag: {
    left: 8,
    position: 'absolute',
    top: 8,
  },
  metaText: {
    gap: dimensions[2],
  },
  option: { color: colors.typography.vampireBlack },
  optionWrapper: {
    alignItems: 'center',
    paddingVertical: dimensions[5],
  },
  previewImage: {
    borderRadius: borderRadii.md,
    flex: 1,
    width: Dimensions.get('window').width - 40,
  },
  previewWrap: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  subHeading: { color: colors.typography.onyx },
  tagline: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  taglineImage: {
    height: dimensions[7],
    width: dimensions[7],
  },
  text: {
    color: colors.typography.onyx,
  },
  tile: {
    flex: 1,
    position: 'relative',
  },
  tileImage: {
    borderRadius: borderRadii.lg - dimensions[0.5],
    flex: 1,
  },
  titleHeaderWrapper: {
    gap: dimensions[1],
    paddingHorizontal: 20,
  },
});

export { styles };
