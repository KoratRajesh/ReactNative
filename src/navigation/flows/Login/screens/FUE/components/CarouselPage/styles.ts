import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  cloudRingsWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    marginBottom: dimensions[12],
  },
  image: {
    aspectRatio: 1,
    marginBottom: dimensions[2],
    marginTop: dimensions[8],
    maxHeight: dimensions[56],
    resizeMode: 'contain',
  },
  tile: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  title: {
    color: colors.vampireBlack,
    marginTop: dimensions[8],
    textAlign: 'center',
  },
});

export default styles;
