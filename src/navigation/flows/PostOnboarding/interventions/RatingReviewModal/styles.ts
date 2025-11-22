import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  moreOptions: {
    gap: dimensions[6],
    width: '100%',
  },
  onyxText: { color: colors.typography.onyx, textAlign: 'center' },
  optionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
  rateSchmooze: {
    gap: dimensions[3],
  },
  rateSchmoozeWrap: {
    gap: dimensions[6],
  },
  ratingIll: {
    alignSelf: 'center',
    height: 120,
    width: 152,
  },
  starsWrap: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  thanks: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
