import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardDescription: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  memesImage: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    height: 60,
  },
  wrapper: {
    gap: dimensions[3],
    marginRight: 8,
    paddingHorizontal: 8,
  },
});

export default styles;
