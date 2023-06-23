import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[2],
    height: dimensions[31],
    justifyContent: 'center',
    minWidth: '33%',
  },
  cardImage: {
    height: dimensions[9],
    width: dimensions[14],
  },

  photoPickerCards: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export { styles };
