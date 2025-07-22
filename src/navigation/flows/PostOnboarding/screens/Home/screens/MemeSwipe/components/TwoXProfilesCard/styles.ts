import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('screen').width;
const itemWidth = screenWidth * 0.64;
const sideSpacing = (screenWidth - itemWidth) / 2;

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  cardWrap: {
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    height: '100%',
    marginLeft: sideSpacing,
    overflow: 'hidden',
    width: itemWidth,
  },
  infoText: { color: colors.typography.tDisabled, textAlign: 'center' },
  profileImage: {
    height: '100%',
    width: '100%',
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
