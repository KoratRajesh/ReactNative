import { Dimensions, StyleSheet } from 'react-native';
import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  shadowWrapper: {
    elevation: 25,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    backgroundColor: colors.common.transparent,
    flexDirection: 'column',
    gap: 16,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
});

export default styles;
