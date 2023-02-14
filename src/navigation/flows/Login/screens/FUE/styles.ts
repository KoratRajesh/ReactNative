import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  carouselWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[8],
  },
  logoImage: {
    aspectRatio: 339 / 134,
    height: (gridSystem.screenGrid.getWidthByColumns(4) * 134) / 339,
    resizeMode: 'contain',
  },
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
