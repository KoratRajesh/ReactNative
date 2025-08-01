import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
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
  dogeImage: { aspectRatio: 1, height: 16 },
  exhausted: {
    alignSelf: 'center',
    height: 160,
    width: '100%',
  },
  genderImage: { flex: 1 },
  graphic: { aspectRatio: 1, height: '100%' },
  headerCard: {
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.sm,
    marginHorizontal: dimensions[3],
    marginTop: dimensions[4],
    padding: dimensions[2],
  },
  headerGradient: StyleSheet.absoluteFillObject,
  headerTitle: {
    color: colors.primary.yaleBlue,
    fontFamily: GTMaruFont.Regular,
    fontSize: 14,
    letterSpacing: 3,
    lineHeight: 19,
  },
  headerTitleRow: { flexDirection: 'row', gap: 4 },
  headerWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    height: 140,
    position: 'absolute',
    width: '100%',
  },
  metaText: { color: colors.common.white, textAlign: 'center' },
  sectionWrapper: { flex: 0.34 },
  textContainer: { gap: 12 },
});

export default styles;
