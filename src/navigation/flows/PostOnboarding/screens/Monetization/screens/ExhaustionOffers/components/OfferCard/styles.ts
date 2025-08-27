import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  gif: {
    aspectRatio: 303 / 180,
    borderRadius: 12,
    width: '100%',
  },
  metaText: { alignItems: 'center', marginTop: 12 },
  offerChip: {
    alignSelf: 'center',
    backgroundColor: colors.common.black,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    position: 'absolute',
    top: -12,
    zIndex: 2,
  },
  plansWrapper: {
    flexDirection: 'row',
    gap: 16,
    marginLeft: 16,
    marginRight: 16,
  },
  popularText: {
    color: colors.typography.onyx,
    marginVertical: 4,
    textAlign: 'center',
  },
  popularWrapper: {
    alignSelf: 'center',
    position: 'absolute',
    top: -6,
    zIndex: 3,
  },
  pricingWrapper: {
    gap: dimensions[4],
    paddingTop: 16,
  },
  text: { textAlign: 'center' },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[1],
    paddingBottom: dimensions[4],
    paddingTop: dimensions[10],
  },
});

export default styles;
