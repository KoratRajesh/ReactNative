import { borderRadii, colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const SIZE = (width - 16) / 5;
const paddingRight = SIZE + 14;

const styles = StyleSheet.create({
  backgroundWrapper: StyleSheet.absoluteFillObject,
  iconTab: {
    aspectRatio: 1,
    height: 40,
    left: 22,
  },
  tipWrapper: { alignSelf: 'flex-end', right: paddingRight, top: -4 },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  toolTipWrapper: {
    position: 'absolute',
    right: 20,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
