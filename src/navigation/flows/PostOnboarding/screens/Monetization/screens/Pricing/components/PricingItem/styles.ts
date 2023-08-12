import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  pricingWrapper: {
    backgroundColor: colors.white,
    flexDirection: 'column',
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[6],
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    paddingBottom: dimensions[3],
  },
});

export default styles;
