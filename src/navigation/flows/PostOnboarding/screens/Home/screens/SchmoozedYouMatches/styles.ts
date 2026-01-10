import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentContainerStyle: {
    paddingHorizontal: dimensions[4],
  },
  countWrapper: {
    marginBottom: dimensions[2],
    marginTop: dimensions[4],
    paddingHorizontal: dimensions[5],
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
  tipIcon: {
    alignSelf: 'flex-end',
    height: 12,
    right: 15,
    width: 16,
  },
  tipWrapper: { bottom: 22, position: 'absolute', right: 10, zIndex: 5 },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipText: { color: colors.common.white },
  tooltipWrapper: { position: 'absolute', right: 44, top: 80, zIndex: 4 },
  undoIcon: {
    bottom: 2,
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
