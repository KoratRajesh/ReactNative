import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    flex: 1,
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
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  nonEmptyCard: {
    backgroundColor: colors._newColors.common.white,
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
