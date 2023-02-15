import { StyleSheet } from 'react-native';
import {
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  text: {
    alignItems: 'center',
    color: colors.black,
    marginTop: dimensions[6],
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    paddingHorizontal: gridSystem.gridTile.padding,
    paddingTop: dimensions[6],
  },
});

export default styles;
