import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  carouselWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[8],
  },
  logoImage: { width: gridSystem.screenGrid.getWidthByColumns(4) },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    paddingTop: dimensions[18],
  },
});

export default styles;
