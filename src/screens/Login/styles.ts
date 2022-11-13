import { Dimensions, StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  logoImage: {
    aspectRatio: 172 / 48,
    height: dimensions[12],
  },
  logoWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  wrapper: {
    height: Dimensions.get('screen').height,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: Dimensions.get('screen').width,
  },
});

export default styles;
