import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: dimensions[2],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
