import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const SHADOW_COLOR = '#82a6bf';

const styles = StyleSheet.create({
  card: {
    gap: dimensions[4],
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['lg'],
    gap: dimensions[6],
    justifyContent: 'center',
    paddingBottom: dimensions[6],
  },
  emptyCardImage: {
    aspectRatio: 1.4,
    borderRadius: 20,
    width: '100%',
  },
  emptyCardText: { color: colors.typography.onyx },
  emptyCardWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 40,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    elevation: 4,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    shadowColor: SHADOW_COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.32,
    shadowRadius: 8,
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  nonEmptyCard: {
    flex: 1,
    gap: dimensions[2],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
