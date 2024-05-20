import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addTile: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: dimensions[2],
    borderStyle: 'dashed',
    borderWidth: 2,
    justifyContent: 'center',
    width: dimensions[13],
  },
  container: {
    flexDirection: 'row',
    marginBottom: dimensions[2],
    marginTop: 6,
    paddingHorizontal: dimensions[5],
  },
  image: {
    borderRadius: 6,
    flex: 1,
  },
  imageBlur: {
    aspectRatio: 1,
    borderRadius: 6,
    position: 'absolute',
    width: '100%',
  },
  imageView: {
    aspectRatio: 1,
    borderRadius: dimensions[2],
    marginRight: dimensions[4],
    width: dimensions[13],
  },
  shadowWrapper: {
    backgroundColor: colors._newColors.common.white,
    elevation: 25,
    shadowColor: colors._newColors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    width: Dimensions.get('screen').width,
  },
  tick: {
    aspectRatio: 1,
    height: dimensions[5],
    left: 15,
    position: 'absolute',
    top: 15,
  },
});

export { styles };
