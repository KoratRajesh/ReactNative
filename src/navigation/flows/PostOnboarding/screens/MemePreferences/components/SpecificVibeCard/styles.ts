import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@foundation';
const CARD_COLOR = '#C8E5F9';
const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: CARD_COLOR,
    borderRadius: dimensions[3],
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
  gif: {
    borderRadius: dimensions[2],
    height: gridSystem.screenGrid.getWidthByColumns(2.05),
    width: gridSystem.screenGrid.getWidthByColumns(2.57),
  },
});

export { styles };
