/* eslint-disable */
import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bottomSheetBackground: {
    backgroundColor: colors.background.lightBlue,
  },
  contentContainer: {
    marginTop: dimensions[5],
  },
  contentView: {
    alignItems: 'flex-start',
    flex: 1,
    justifyContent: 'space-between',
    marginRight: dimensions[2],
  },
  ctaText: {
    color: colors.primary.yaleBlue,
    marginTop: dimensions[5],
  },
  freeProductButtonContainer: {
    marginTop: dimensions[5],
  },
  freeProductButtonIcon: {
    height: dimensions[4],
    width: dimensions[4],
  },
  freeProductGradient: {
    alignItems: 'center',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  freeProductHeaderImage: {
    height: 160,
    width: 181,
  },
  freeProductInfoContainer: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    marginTop: dimensions[5],
    padding: dimensions[1],
  },
  freeProductInfoIcon: {
    height: 24,
    marginRight: dimensions[2],
    width: 24,
  },
  freeProductInfoText: {
    color: colors.typography.onyx,
  },
  freeProductTitle: {
    marginTop: dimensions[5],
    textAlign: 'center',
  },
  handleIndicator: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: dimensions[1.5],
    marginBottom: dimensions[1],
    width: dimensions[11],
  },
  imageIcon: {
    alignSelf: 'center',
    borderRadius: 10,
    bottom: -dimensions[2.5],
    height: dimensions[5],
    position: 'absolute',
    width: dimensions[5],
  },
  imagesContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  linearGradient: {
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  lottieView: {
    flex: 1,
  },
  mediaContainer: {
    height: 80,
    width: 60,
  },
  mediaPlayerImage: {
    height: '100%',
    width: '100%',
  },
  bgGradient: StyleSheet.absoluteFillObject,
  modalSubtitle: {
    color: colors.typography.onyx,
    flexShrink: 1,
    marginTop: dimensions[1],
  },
  modalTitle: {
    flexShrink: 1,
  },
  pressable: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: dimensions[2],
  },
  progressBarContainer: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  progressBarWrapper: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.sm,
    flex: 1,
    height: 6,
    marginHorizontal: dimensions[2],
    marginVertical: dimensions[2],
    overflow: 'hidden',
  },
  progressHeaderContainer: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    padding: dimensions[2],
  },
  progressImage: {
    height: 32,
    width: 32,
  },
  subtitleText: {
    color: colors.primary.blueShadesBlue_1,
    flexShrink: 1,
    marginTop: dimensions[1],
  },
  titleText: {
    color: colors.typography.blueDivText,
    letterSpacing: 1,
  },
  twoImageContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  twoImageLeft: {
    borderRadius: 24,
    height: 48,
    width: 48,
  },
  twoImageRight: {
    borderRadius: 24,
    height: 48,
    marginLeft: -dimensions[2],
    width: 48,
  },
});

// Helper functions for dynamic styles
export const getImageStyle = (index: number, imagesLength: number) => ({
  width: dimensions[10],
  height: dimensions[10],
  borderRadius: 20,
  borderWidth: index < imagesLength - 1 ? 2 : 0,
  borderColor: colors.primary.blueShadesBlue_11,
  zIndex: index * -1,
  marginLeft: index ? -dimensions[5] : 0,
});

export const getProgressBarFillStyle = (current: number) => ({
  backgroundColor: colors.primary.yaleBlue,
  borderRadius: borderRadii.sm,
  height: '100%',
  width: current + '%',
});

export const getFreeProductHeaderImageStyle = (
  customStyle?: Record<string, unknown> | null
) => ({
  ...styles.freeProductHeaderImage,
  ...(customStyle || {}),
});

export default styles;
