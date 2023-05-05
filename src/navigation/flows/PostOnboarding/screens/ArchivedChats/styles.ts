import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.onyx,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  emptyCard: {
    alignItems: 'center',
    gap: dimensions[8],
    justifyContent: 'center',
    paddingVertical: dimensions[15],
  },
  emptyCardImage: {
    aspectRatio: 216.96 / 174.46,
    height: dimensions[44],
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
    flex: 1,
    gap: dimensions[2],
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
