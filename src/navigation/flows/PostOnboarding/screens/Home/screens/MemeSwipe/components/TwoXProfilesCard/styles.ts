import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('screen').width;
const itemWidth = screenWidth * 0.64;
const sideSpacing = (screenWidth - itemWidth) / 2;

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  bottomInfo: {
    alignItems: 'center',
    gap: 20,
  },
  cardWrap: {
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    height: '100%',
    marginLeft: sideSpacing,
    overflow: 'hidden',
    width: itemWidth,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ rotate: '180deg' }],
  },
  infoText: { color: colors.typography.tDisabled, textAlign: 'center' },
  infoView: {
    ...StyleSheet.absoluteFillObject,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
  },
  insideWrap: {
    alignItems: 'center',
    flex: 1,
  },
  titleText: { color: colors.common.white, textAlign: 'center' },
  wrapper: {
    flex: 1,
    gap: dimensions[8],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[12.5],
  },
});

export default styles;
