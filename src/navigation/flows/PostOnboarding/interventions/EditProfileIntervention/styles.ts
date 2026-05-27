import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiPickerTetx: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  aiPickerWrap: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderColor: colors.divider.dividerGreenDiv,
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    borderWidth: borderWidths.thin,
    height: dimensions[9],
    left: 0,
    overflow: 'hidden',
    paddingTop: dimensions[1.5],
    position: 'absolute',
    right: 0,
    top: 0,
  },
  avatar: {
    borderColor: colors.common.white,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.thicker,
    height: dimensions[30],
    width: dimensions[24],
  },
  avatarRow: {
    flexDirection: 'row',
  },
  bgWrap: StyleSheet.absoluteFillObject,
  button: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[2],
    width: '100%',
  },
  circleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  complitionInfo: {
    alignSelf: 'center',
    borderRadius: 8,
    bottom: 12,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 6,
    position: 'absolute',
  },
  complitionInfoText: {
    color: colors.greenShades.gShadesGreen_8,
  },
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    bottom: 40,
    gap: dimensions[6],
    overflow: 'hidden',
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  contentWrapper2: {
    backgroundColor: colors.common.white,
    borderColor: colors.common.white,
    borderRadius: dimensions[5],
    borderWidth: 0.8,
    bottom: 40,
    gap: dimensions[5],
    overflow: 'hidden',
    paddingVertical: dimensions[5],
    position: 'absolute',
  },
  descriptionInfo: {
    gap: 20,
    paddingHorizontal: 16,
  },
  descriptionText: {
    textAlign: 'center',
  },
  gradientBg: StyleSheet.absoluteFillObject,
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  image1: {
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: dimensions[25],
  },
  imageTile: {
    alignItems: 'center',
  },
  imageWrapper: {
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: dimensions[15],
    width: dimensions[15],
  },
  improveWithAI: {
    color: colors.primary.blueShadesBlue_1,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  outerWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(80),
  },
  profileImage: {
    height: '100%',
    width: '100%',
  },
  progressText: {
    color: colors.primary.yaleBlue,
  },
  tagWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.common.white,
    borderRadius: 20,
    borderWidth: borderWidths.thicker,
    bottom: -12,
    height: 24,
    position: 'absolute',
    width: 34,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
