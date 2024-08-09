import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomContentWrapper: {
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
  },
  bottomTitle: {
    color: colors.common.white,
    textAlign: 'center',
  },
  bottomWrapper: {
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
  contentWrapper: {
    flex: 1,
    gap: 32,
    paddingHorizontal: 20,
  },
  genderImage: { flex: 1 },
  logo: {
    alignSelf: 'center',
    aspectRatio: 100 / 112,
    top: -72,
    width: 100,
  },
  metaText: { color: colors.common.white, textAlign: 'center' },
  sectionWrapper: { flex: 0.5 },
  textContainer: { gap: 12 },
});

export default styles;
