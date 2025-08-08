import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, Platform, StyleSheet } from 'react-native';

const iconBg = '#D9D9D9';
const { width } = Dimensions.get('window');
const SIZE = (width - 64) / 5;
const paddingLeft = SIZE + SIZE / 2;

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6,
  },
  innerWrap: {
    bottom: Platform.OS === 'ios' ? 24 : 14,
    position: 'absolute',
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    left: 20,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[5],
    width: '100%',
  },
  shortcutIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: iconBg,
    borderRadius: borderRadii.full,
    height: 48,
    justifyContent: 'center',
    left: paddingLeft,
    top: 2,
  },
  shortcutImage: {
    aspectRatio: 1,
    height: dimensions[11],
  },
  subTitle: {
    color: colors.typography.onyx,
  },
  title: {
    color: colors.typography.vampireBlack,
  },
  titleWrap: {
    alignItems: 'center',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  tooltip: {
    aspectRatio: 1,
    height: 20,
    left: paddingLeft + 12,
    top: -6,
  },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(70),
    height: '100%',
    width: '100%',
  },
});

export default styles;
