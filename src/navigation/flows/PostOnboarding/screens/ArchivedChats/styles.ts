import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,

    borderRadius: borderRadii['lg'],

    gap: dimensions[4],
  },
  emptyCard: {
    alignItems: 'center',
    gap: dimensions[6],
    justifyContent: 'center',
    paddingBottom: dimensions[6],
  },
  emptyCardImage: {
    aspectRatio: 1.4,
    borderRadius: 20,
    width: '100%',
  },
  emptyCardText: { color: colors.onyx },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  nonEmptyCard: {
    backgroundColor: colors.red,
    flex: 1,
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
