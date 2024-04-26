import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[10],
  },
  gif: {
    aspectRatio: 303 / 180,
    borderRadius: 12,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingBottom: dimensions[3],
  },
  innerWrapper: {
    paddingTop: dimensions[3],
  },
  metaText: { alignItems: 'center' },
  plansWrapper: {
    flexDirection: 'row',
    gap: 16,
    marginLeft: 20,
    marginRight: 20,
  },
  pricingWrapper: {
    gap: dimensions[4],
    paddingTop: dimensions[3],
  },
  text: {
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
