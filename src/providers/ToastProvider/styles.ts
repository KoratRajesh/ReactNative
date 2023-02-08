import { gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    left: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    right: gridSystem.screenGrid.horizontalPadding,
    zIndex: 9999,
  },
});

export default styles;
