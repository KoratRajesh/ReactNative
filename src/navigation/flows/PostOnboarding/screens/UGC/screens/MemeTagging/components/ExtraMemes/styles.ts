import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addTile: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.steelBlue,
    borderRadius: dimensions[2],
    borderStyle: 'dashed',
    borderWidth: 2,
    justifyContent: 'center',
    width: dimensions[15],
  },
  container: {
    flexDirection: 'row',
    marginBottom: dimensions[2],
    marginTop: 6,
    paddingHorizontal: dimensions[5],
  },
  image: {
    backgroundColor: colors.black,
    borderRadius: dimensions[2],
    flex: 1, // opacity: 0.5,
  },
  imageView: {
    aspectRatio: 1,
    borderRadius: dimensions[2],
    marginRight: dimensions[4],
    width: dimensions[15],
  },
  tick: {
    aspectRatio: 1,
    height: dimensions[5],
    left: dimensions[5],
    position: 'absolute',
    top: dimensions[5],
  },
});

export { styles };
