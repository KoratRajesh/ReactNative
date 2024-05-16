import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  camera: {
    aspectRatio: 15 / 13,
    flexShrink: 0,
    width: dimensions[15],
  },
  card: {
    aspectRatio: 162 / 123,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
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
    aspectRatio: 15 / 13,
    flexShrink: 0,
    width: dimensions[15],
  },
  photoPickerCards: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export { styles };
