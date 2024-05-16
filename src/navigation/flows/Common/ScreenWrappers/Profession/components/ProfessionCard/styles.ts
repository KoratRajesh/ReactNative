import { Dimensions, StyleSheet } from 'react-native';
import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
    width:
      (Dimensions.get('screen').width -
        (gridSystem.screenGrid.horizontalPadding * 2 + dimensions[3])) /
      2,
  },
  gif: {
    aspectRatio: 1.11 / 1,
    borderRadius: dimensions[2],
  },
});

export { styles };
