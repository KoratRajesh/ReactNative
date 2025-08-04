import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const TILE_ASPECT_RATIO = 0.66;

const styles = StyleSheet.create({
  contentWrapper: {
    borderTopLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[3],
  },
  dataContentStyle: {
    gap: 16,
    justifyContent: 'flex-start',
    paddingHorizontal: dimensions[4],
  },
  emptyCardWrapper: {
    alignItems: 'center',
    aspectRatio: TILE_ASPECT_RATIO,
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['sm'],
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    height: '100%',
    justifyContent: 'center',
    position: 'relative',
    width: 115,
  },
  emptyDataContentStyle: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
  },
  headerWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  image: {
    borderRadius: borderRadii['xs'],
    flex: 1,
    overflow: 'hidden',
  },
  likeThumbIconWrap: { paddingRight: dimensions[4] },
  tile: {
    aspectRatio: 115 / 172,
    width: 115,
  },
  tileName: { color: colors.typography.onyx },
  tileWrapper: {
    flex: 1,
    gap: dimensions[2],
    width: 115,
  },
  title: {
    color: colors.typography.vampireBlack,
    paddingLeft: dimensions[4],
  },
  wrapperStyles: { height: dimensions[40] },
});

export default styles;
