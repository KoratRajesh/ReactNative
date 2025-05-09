import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const TILE_ASPECT_RATIO = 0.66;

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.8; // Each card takes 80% of the screen width
const CARD_SPACING = width * 0.2; // 20% of the screen width

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.red,
    borderRadius: 16,
    height: 200,
    justifyContent: 'center',
    marginRight: CARD_SPACING * 0.1,
    width: CARD_WIDTH,
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flex: 1,
    justifyContent: 'center',
  },
  contentContainerStyle: {
    paddingHorizontal: dimensions[7],
  },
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
  image: {
    borderRadius: borderRadii['xs'],
    flex: 1,
    overflow: 'hidden',
  },
  likeThumbIconWrap: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[3],
    zIndex: 2,
  },
  text: {
    color: colors.common.white,
    fontSize: 20,
  },
  tile: {
    aspectRatio: 0.88,
    borderRadius: borderRadii.lg,
    marginLeft: dimensions[3],
    overflow: 'hidden',
  },
  tileName: { color: colors.typography.onyx },
  tileWrapper: {
    flex: 1,
    // paddingLeft: dimensions[1],
    // paddingTop: dimensions[2],
  },
  title: {
    color: colors.typography.vampireBlack,
    paddingLeft: dimensions[4],
  },
  wrapperStyles: { height: dimensions[40] },
});

export default styles;
