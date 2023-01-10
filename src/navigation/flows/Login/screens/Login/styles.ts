import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    width: '100%',
  },
  headerRightFiller: {
    aspectRatio: 1 / 1,
    height: dimensions[10], // Height of left header button.
  },
  innerWrapper: { flex: 1 },
  logoImage: {
    aspectRatio: 172 / 48,
    height: dimensions[12],
  },
  logoWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
