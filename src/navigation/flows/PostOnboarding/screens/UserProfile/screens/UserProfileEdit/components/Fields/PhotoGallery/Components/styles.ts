import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1,
    borderRadius: dimensions[3],
    flex: 1,
    height: Dimensions.get('window').width / 2,
    justifyContent: 'center',
    minWidth: '33%',
  },
  crossButton: {
    position: 'absolute',
    right: -5,
    top: -8,
  },
  image: {
    borderRadius: dimensions[3],
    flex: 1,
    padding: 1,
  },
  nonEmptyCard: {
    backgroundColor: colors.white,
  },
  photoPickerCards: {
    columnGap: dimensions[3],
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: dimensions[4],
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
  },
});

export { styles };
