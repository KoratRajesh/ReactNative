import { StyleSheet } from 'react-native';
import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  text: {
    alignItems: 'center',
    color: colors.black,
    marginTop: dimensions[6],
    textAlign: 'center',
  },
  wrapper: {
    paddingHorizontal: gridSystem.gridTile.padding,
    paddingTop: dimensions[6],
  },
});

export default styles;
