import { StyleSheet } from 'react-native';
import { dimensions, colors } from '@foundation';

const styles = StyleSheet.create({
  cards: {
    gap: dimensions[3],
  },
  emptyWrapper: {
    flex: 1,
    paddingHorizontal: dimensions[2],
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
    gap: dimensions[4],
  },
});

export { styles };
