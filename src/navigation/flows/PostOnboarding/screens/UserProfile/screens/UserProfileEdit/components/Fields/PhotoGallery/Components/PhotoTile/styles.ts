import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
import { MARGIN } from '../Chrome/Config';

const styles = StyleSheet.create({
  card: {
    borderRadius: dimensions[3],
    flex: 1,
    margin: MARGIN,
  },
  crossButton: {
    position: 'absolute',
    right: -5,
    top: -8,
  },
  image: {
    borderRadius: dimensions[3],
    flex: 1,
  },
  loader: { aspectRatio: 1, height: dimensions[10] },
  photoPickerCards: {
    columnGap: dimensions[3],
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: dimensions[4],
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
    top: '40%',
  },
  scrim: {
    backgroundColor: colors.black,
    height: '100%',
    opacity: 0.6,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
