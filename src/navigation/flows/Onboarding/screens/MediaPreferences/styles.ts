import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  extraMetaText: {
    color: colors.onyx,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  innerWrapper: {
    gap: dimensions[6],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
