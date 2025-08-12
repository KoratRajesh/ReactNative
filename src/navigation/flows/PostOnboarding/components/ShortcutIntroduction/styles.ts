import { borderRadii, colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const SIZE = (width - 64) / 5;
const paddingLeft = SIZE + 12;

const styles = StyleSheet.create({
  backgroundWrapper: StyleSheet.absoluteFillObject,
  iconTab: {
    aspectRatio: 1,
    height: 40,
    left: 22,
  },
  tipWrapper: { left: 36 },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  toolTipWrapper: {
    // backgroundColor: colors.red,
    left: paddingLeft,
    position: 'absolute',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
