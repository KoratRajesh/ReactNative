import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    gap: dimensions[9],
    paddingBottom: 50,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export default styles;
