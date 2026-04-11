import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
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
  contentContainer: { gap: dimensions[3], paddingVertical: dimensions[3] },
  contentContainerStyle: { paddingBottom: dimensions[20] },
  filterDot: {
    backgroundColor: colors.primary.blueShadesBlue_3,
    borderColor: colors.background.arcticBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    height: dimensions[2.5],
    position: 'absolute',
    right: -2,
    top: -2,
    width: dimensions[2.5],
  },
  filterIcon: {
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
  filterIconWrapper: {
    alignContent: 'center',
    alignSelf: 'flex-end',
    backgroundColor: colors.background.arcticBlue,
    borderBottomLeftRadius: borderRadii.md,
    borderTopLeftRadius: borderRadii.md,
    bottom: dimensions[5],
    justifyContent: 'center',
    padding: dimensions[1.5],
    paddingRight: dimensions[3],
    position: 'absolute',
    zIndex: 2,
  },
  filtersWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  scrollView: { marginHorizontal: dimensions[4] },
  sectionContainer: {
    flexDirection: 'row',
  },
  whiteText: {
    color: colors.common.white,
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
