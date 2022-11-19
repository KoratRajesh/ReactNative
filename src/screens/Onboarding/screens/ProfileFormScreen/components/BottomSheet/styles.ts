import { Dimensions, StyleSheet } from 'react-native';

import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomSheet: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  wrapper: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    width: Dimensions.get('screen').width,
  },
});

export default styles;
