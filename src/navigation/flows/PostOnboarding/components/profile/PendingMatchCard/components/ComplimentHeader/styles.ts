import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[3],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
