import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  camera: {
    aspectRatio: 13 / 9,
    flexShrink: 0,
    width: dimensions[14],
  },
  card: {
    aspectRatio: 162 / 123,
    borderRadius: dimensions[3],
    flex: 1,
    paddingVertical: dimensions[3],
  },
  cardInnerWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  gallery: {
    aspectRatio: 1 / 1,
    flexShrink: 0,
    width: dimensions[14],
  },
  photoPickerCards: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export { styles };
