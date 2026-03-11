import { borderRadii, colors, dimensions } from '@foundation';
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    flex: 1,
    opacity: 0.8,
  },
  gradient: StyleSheet.absoluteFillObject,
  insideWrap: {
    flex: 1,
    gap: dimensions[3],
    paddingTop: Platform.select({ ios: 106, android: 98 }),
  },
  progressInfoText: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  progressInfoView: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  tooltipIcon: {
    alignItems: 'center',
  },
  travelPassIcon: {
    alignSelf: 'center',
    aspectRatio: 1.46,
    height: dimensions[15],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
