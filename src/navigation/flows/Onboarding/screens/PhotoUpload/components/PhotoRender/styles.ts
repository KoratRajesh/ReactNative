import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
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
  incognitoTitle: { height: 32, width: 28 },
  incognitoView: {
    alignItems: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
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
