import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addPersonality: {
    color: colors.common.white,
    textAlign: 'center',
  },
  addPersonalityWrap: {
    bottom: dimensions[3],
    color: colors.common.white,
    gap: dimensions[2],
    left: dimensions[3],
    position: 'absolute',
    right: dimensions[3],
    textAlign: 'center',
  },
  cardWrap: {
    alignItems: 'center',
  },
  emptyInsight: {
    aspectRatio: 1.12,
    height: dimensions[60],
    left: dimensions[6],
  },
  emptyInsightBg: {
    aspectRatio: 0.93,
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
  },
  emptyInsightBgImg: {
    borderRadius: borderRadii.sm,
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  insideWrap: {
    gap: dimensions[8],
  },
  piLottie: {
    alignSelf: 'center',
    height: 110,
    position: 'absolute',
    top: 26,
    width: 140,
  },
  plusIcon: { alignSelf: 'center' },
  title: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    alignContent: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: dimensions[5],
  },
});

export default styles;
