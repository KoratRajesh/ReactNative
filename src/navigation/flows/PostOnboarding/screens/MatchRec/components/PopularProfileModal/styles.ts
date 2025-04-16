import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  flashIcon: { height: dimensions[4], width: dimensions[4] },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[20],
    overflow: 'hidden',
  },
  imageWrap: {
    alignItems: 'center',
    height: dimensions[23],
  },
  infoWrap: { gap: dimensions[2] },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  leftBtnText: { color: colors.primary.yaleBlue },
  leftButtonWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderBlockColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thick,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  popularTagWrap: {
    alignItems: 'center',
    backgroundColor: colors.semantics.cosmicYellowYellow_2,
    borderColor: colors.background.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    bottom: 0,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[0.5],
    position: 'absolute',
    zIndex: 2,
  },
  rightBtnText: { color: colors.common.white },
  rightButtonWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  section: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
  },
  text: { color: colors.typography.vampireBlack, textAlign: 'center' },
  textButton: { alignSelf: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
