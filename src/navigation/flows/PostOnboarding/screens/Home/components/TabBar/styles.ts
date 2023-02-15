import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  iconsWrapper: {
    alignItems: 'baseline',
    flexDirection: 'row',
    height: dimensions[6],
    justifyContent: 'space-around',
  },
  tabBar: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[4.5],
  },
});

export default styles;
