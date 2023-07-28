import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingLeft: gridSystem.screenGrid.horizontalPadding,
    paddingRight: gridSystem.screenGrid.horizontalPadding + dimensions[8],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
