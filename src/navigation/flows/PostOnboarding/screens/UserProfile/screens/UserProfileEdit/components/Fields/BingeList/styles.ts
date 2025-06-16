import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions } from '@foundation';

const TILE_ASPECT_RATIO = 115 / 172;

const styles = StyleSheet.create({
  carouselAddCardWrapper: {
    aspectRatio: TILE_ASPECT_RATIO,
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
