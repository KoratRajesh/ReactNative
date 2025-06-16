import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions, textVariants } from '@foundation';

const TILE_ASPECT_RATIO = 115 / 137;

const styles = StyleSheet.create({
  carouselAddCardWrapper: {
    aspectRatio: TILE_ASPECT_RATIO,
    paddingBottom: dimensions[2] + textVariants['b2-m'].lineHeight,
    paddingTop: dimensions[2],
    width: 115,
  },
  carouselContentCard: {
    flex: 1,
    paddingTop: dimensions[2],
  },
  carouselContentCardName: { color: colors.typography.vampireBlack },
  carouselContentCardWrapper: {
    aspectRatio: TILE_ASPECT_RATIO,
    flex: 1,
    gap: dimensions[2],
    padding: borderWidths.normal,
    width: 115,
  },
  contentWrapper: { gap: dimensions[2] },
  headerWrapper: { flexDirection: 'row', justifyContent: 'space-between' },
  infoText: { color: colors.typography.vampireBlack },
  itemsWrapper: { marginHorizontal: -dimensions[5] },
  listContent: { gap: 15, paddingHorizontal: dimensions[5] },
  titleText: { color: colors.typography.vampireBlack },
});

export default styles;
