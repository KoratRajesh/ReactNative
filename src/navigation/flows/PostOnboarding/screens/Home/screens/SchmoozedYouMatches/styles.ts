import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const shadowColor = '#A7BDD1';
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
  contentContainerStyle: {
    paddingBottom: dimensions[20],
  },
  countWrapper: {
    marginBottom: dimensions[2],
    marginTop: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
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
    bottom: dimensions[20],
    justifyContent: 'center',
    padding: dimensions[1.5],
    paddingRight: dimensions[3],
    position: 'absolute',
  },
  filterWrapper: {
    paddingHorizontal: 20,
  },
  firstMatchTipWrapper: {
    bottom: 20,
    position: 'absolute',
    width: '100%',
    zIndex: 2,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    elevation: 4,
    paddingBottom: dimensions[1],
    shadowColor: shadowColor,
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  headerWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    marginBottom: dimensions[2],
    paddingLeft: dimensions[5],
    paddingRight: dimensions[3],
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[10],
  },
  matchMakerText: { flex: 1 },
  paginationLoader: {
    marginVertical: dimensions[4],
  },
  sectionContainer: {
    flexDirection: 'row',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginBottom: dimensions[1],
    marginLeft: dimensions[5],
    marginTop: dimensions[4],
  },
  undoIcon: {
    bottom: 2,
    justifyContent: 'center',
  },
  whatsThis: { color: colors.primary.yaleBlue },
  whatsThisWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
    paddingRight: 20,
  },
  whiteText: {
    color: colors.common.white,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
