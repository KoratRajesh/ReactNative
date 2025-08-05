import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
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
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
  },
  contentWrapper: {
    flex: 1,
    gap: 32,
    paddingHorizontal: 20,
  },
  dogeImage: { aspectRatio: 1, height: 16 },
  dummyBgBox: {
    aspectRatio: 1,
    borderRadius: 6,
    overflow: 'hidden',
    padding: 4,
    position: 'absolute',
    transform: [{ rotate: '13deg' }],
    width: 34,
  },
  exhausted: {
    height: 200,
    width: '100%',
  },
  genderImage: { flex: 1 },
  graphic: { aspectRatio: 1, height: '100%' },
  headerCard: {
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.sm,
    marginHorizontal: dimensions[3],
    marginTop: dimensions[3],
    padding: dimensions[2],
  },
  headerCardInfo: {
    flexDirection: 'row',
    gap: 4,
  },
  headerGradient: StyleSheet.absoluteFillObject,
  headerTitle: {
    color: colors.primary.yaleBlue,
    fontFamily: GTMaruFont.Regular,
    fontSize: 14,
    letterSpacing: 1,
    lineHeight: 19,
  },
  headerTitleRow: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  headerWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    height: 140,
    position: 'absolute',
    width: '100%',
  },
  insightGraphic: {
    aspectRatio: 1,
    backgroundColor: colors.typography.blueDisabled_2,
    borderRadius: 6,
    width: 34,
  },
  insightGraphicWrap: { aspectRatio: 1, width: 40 },
  mainWrapper: {
    gap: 12,
    height: '100%',
    width: '100%',
  },
  metaText: { color: colors.typography.tDisabled, textAlign: 'center' },
  notifyMeWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  sectionWrapper: { flex: 0.34 },
  textContainer: { gap: 12 },
  wrapper: {
    borderRadius: borderRadii.lg,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

export default styles;
