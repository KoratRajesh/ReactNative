import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  innerWrapper: { flex: 1 },
  logoImage: {
    aspectRatio: 172 / 48,
    height: dimensions[12],
  },
  logoWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
