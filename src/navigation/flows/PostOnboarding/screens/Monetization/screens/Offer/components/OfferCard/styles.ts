import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  gif: {
    aspectRatio: 303 / 180,
    borderRadius: 12,
    width: '100%',
  },
  plansWrapper: {
    flexDirection: 'row',
    gap: 16,
    marginLeft: 20,
    marginRight: 20,
  },
  popularWrapper: { alignSelf: 'center', position: 'absolute', top: -6 },
  pricingWrapper: {
    gap: dimensions[4],
    paddingTop: dimensions[3],
  },
  text: { textAlign: 'center' },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[10],
  },
});

export default styles;
