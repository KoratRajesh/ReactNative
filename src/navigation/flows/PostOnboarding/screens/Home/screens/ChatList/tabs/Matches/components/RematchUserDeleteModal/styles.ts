import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  closeButton: {
    alignSelf: 'flex-end',
  },
  footer: {
    gap: dimensions[6],
  },
  infoText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[1],
    paddingBottom: dimensions[7],
    padding: dimensions[4],
  },
  leftText: {
    color: colors.typography.onyx,
  },
  userInfo: {
    gap: dimensions[1],
  },
  userInfoView: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  userView: {
    aspectRatio: 1,
    height: dimensions[11],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
