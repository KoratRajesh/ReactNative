import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  backdrop: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  badge: {
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1.04,
    left: 31,
    paddingHorizontal: 5,
    position: 'absolute',
    top: 7,
  },
  badgeText: {
    color: colors.greenShades.gShadesGreen_7,
  },
  button: {
    alignContent: 'center',
    alignSelf: 'flex-end',
    backgroundColor: colors.background.arcticBlue,
    borderBottomLeftRadius: borderRadii.md,
    borderTopLeftRadius: borderRadii.md,
    justifyContent: 'center',
    padding: dimensions[1.5],
    paddingRight: dimensions[3],
  },
  contentWrapper: {
    bottom: dimensions[21],
    position: 'absolute',
    right: 0,
  },
  gradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  iconWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_3,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[1],
    height: dimensions[13],
    justifyContent: 'center',
    minWidth: dimensions[13],
    padding: dimensions[4],
  },
  tooltip: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.sm,
    marginRight: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  triangleWrapper: {
    alignSelf: 'flex-end',
    marginBottom: dimensions[3],
    marginRight: dimensions[9],
  },
  whiteText: {
    color: colors.common.white,
  },
});
