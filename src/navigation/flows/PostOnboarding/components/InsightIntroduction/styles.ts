import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, Platform, StyleSheet } from 'react-native';

const iconBg = '#D9D9D9';
const { width } = Dimensions.get('window');
const SIZE = (width - 64) / 5;
const paddingRight = SIZE + SIZE / 2 - 12;

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bullet: {
    color: colors.typography.tDisabled,
  },
  card: {
    borderRadius: borderRadii.sm,
    gap: dimensions[1],
    justifyContent: 'center',
    overflow: 'hidden',
    padding: dimensions[4],
    zIndex: 1,
  },
  infoWrap: {
    gap: dimensions[4],
  },
  innerWrap: {
    alignItems: 'flex-end',
    bottom: Platform.OS === 'ios' ? 24 : 14,
    left: 20,
    position: 'absolute',
    right: 20,
  },
  innerWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[3],
    padding: dimensions[3],
    width: '100%',
  },
  insightIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: iconBg,
    borderRadius: borderRadii.full,
    height: 46,
    justifyContent: 'center',
    right: paddingRight - 12,
    top: 2,
  },
  motherDayTagText: { color: colors.typography.tDisabled },
  motherDayTagWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(42),
    borderRadius: borderRadii.full,
    marginRight: 'auto',
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
  suggestionText: {
    color: colors.typography.tDisabled,
  },
  suggestionTextWrap: {
    paddingTop: dimensions[8],
  },
  title: {
    color: colors.typography.vampireBlack,
  },
  titleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'space-between',
  },
  tooltip: {
    aspectRatio: 1,
    height: 20,
    right: paddingRight,
    top: -6,
  },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(70),
    height: '100%',
    width: '100%',
  },
});

export default styles;
