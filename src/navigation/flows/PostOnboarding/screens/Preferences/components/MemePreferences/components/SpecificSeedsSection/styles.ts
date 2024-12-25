import { StyleSheet } from 'react-native';
import { dimensions, colors } from '@foundation';

const styles = StyleSheet.create({
  cards: {
    gap: dimensions[3],
  },
  row: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  wrapper: {
    gap: dimensions[2],
  },
});

export { styles };
