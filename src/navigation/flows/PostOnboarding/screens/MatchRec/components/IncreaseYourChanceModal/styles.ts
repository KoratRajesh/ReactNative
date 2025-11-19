import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  bottomButton: {
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    width: '100%',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  infoView: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    paddingTop: dimensions[5],
  },
  isTheOne: {
    aspectRatio: 222 / 96,
    height: 96,
    marginTop: 22,
  },
  leftBalance: {
    alignSelf: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: 0.8,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  nudgeIcon: {
    aspectRatio: 1,
    height: 35,
  },
  nudgeIconWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    bottom: -6,
    height: 30,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
  },
  profileImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    width: dimensions[20],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
