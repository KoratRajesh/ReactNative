import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: dimensions[3],
    flex: 1,
    height: dimensions[31],
    justifyContent: 'center',
  },
  crossButton: {
    position: 'absolute',
    right: -5,
    top: -8,
  },
  image: {
    flex: 1,
  },
  photoPickerCards: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
  },
});

export { styles };
