import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomContentWrapper: {
    flex: 1,
    gap: dimensions[8],
    paddingBottom: dimensions[8],
  },
  bottomTitle: {
    color: colors.common.white,
    textAlign: 'center',
  },
  bottomWrapper: {
    flex: 1,
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  contentWrapper: {
    flex: 1,
    gap: 32,
    paddingHorizontal: 20,
  },
  exhausted: {
    alignSelf: 'center',
    height: 160,
    width: '100%',
  },
  genderImage: { flex: 1 },
  metaText: { color: colors.common.white, textAlign: 'center' },
  sectionWrapper: { flex: 0.34 },
  textContainer: { gap: 12 },
});

export default styles;
