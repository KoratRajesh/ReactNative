import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addTile: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.steelBlue,
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 2,
    justifyContent: 'center',
    width: dimensions[15],
  },
  container: {
    flexDirection: 'row',
    marginBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  image: { borderRadius: dimensions[2], flex: 1 },
  imageView: {
    aspectRatio: 1,
    borderColor: colors.steelBlue,
    borderRadius: dimensions[2],
    borderWidth: 2,
    marginRight: dimensions[4],
    width: dimensions[15],
  },
});

export { styles };
