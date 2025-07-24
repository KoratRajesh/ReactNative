import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';
import { Dimensions, Platform, StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    width: 32,
  },
  bBadgeIcon: {
    aspectRatio: 0.85,
    height: dimensions[8],
  },
  bTestingInfoText: {
    color: colors.typography.onyx,
    flex: 1,
  },
  bTestingInfoView: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  bottomSheet: {
    backgroundColor: colors.common.white,
    flexDirection: 'column',
    gap: dimensions[5],
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
  },
  bulbIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.xs,
    height: dimensions[7],
    justifyContent: 'center',
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    gap: dimensions[2],
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 16,
    position: 'absolute',
    right: 0,
  },
  checkOutTipsWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.sm,
    bottom: dimensions[29],
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    left: dimensions[5],
    padding: dimensions[3],
    position: 'absolute',
    right: dimensions[5],
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
  },
  innerWrapper: {
    flexDirection: 'column',
    gap: dimensions[6],
    paddingBottom: dimensions[34],
  },
  largeCard: {
    borderRadius: borderRadii.lg,
    height: Platform.OS === 'ios' ? 400 : dimensions[90],
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    padding: borderWidths.thick,
    width: Dimensions.get('screen').width - dimensions[10],
  },
  largeCardInside: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    flex: 1,
    justifyContent: 'center',
  },
  largeCardPlaceholder: {
    borderRadius: borderRadii.lg,
    height: '100%',
    width: '100%',
  },
  metaText: {
    gap: dimensions[2],
    marginTop: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  progressWrapper: {
    paddingHorizontal: dimensions[5],
  },
  tagline: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  taglineImage: {
    height: dimensions[7],
    width: dimensions[7],
  },
  text: {
    color: colors.typography.onyx,
    flexWrap: 'wrap',
    flex: 1,
  },
  tile: {
    flex: 1,
    position: 'relative',
  },
  tileImage: {
    borderRadius: borderRadii.lg - dimensions[0.5],
    flex: 1,
  },
});

export { styles };
