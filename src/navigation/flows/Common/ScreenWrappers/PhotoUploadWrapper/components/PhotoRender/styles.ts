import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    flex: 1,
    justifyContent: 'center',
    minWidth: '33%',
  },
  crossButton: {
    position: 'absolute',
    right: -4,
    top: -6,
  },
  image: {
    borderRadius: dimensions[3],
    flex: 1,
    padding: 1,
  },
  incognitoTitle: { height: 32, width: 28 },
  incognitoView: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  nonEmptyCard: {
    backgroundColor: colors.common.white,
    borderWidth: 1.2,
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
