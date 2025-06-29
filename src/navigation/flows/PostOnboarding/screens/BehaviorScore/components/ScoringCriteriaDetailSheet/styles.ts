import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  checkListIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  checkListTitle: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  checkListWrap: {
    gap: dimensions[4],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  headerInside: {
    alignItems: 'flex-start',
    gap: dimensions[1],
  },
  highlightedText: {
    textAlign: 'center',
  },
  infoWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  listWrapper: { gap: dimensions[4] },
  scoreLogicText: {
    color: colors.greenShades.gShadesGreen_3,
    textAlign: 'center',
  },
  scoreLogicView: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.md,
    paddingVertical: dimensions[1],
  },
  wrapper: {
    gap: dimensions[7],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
