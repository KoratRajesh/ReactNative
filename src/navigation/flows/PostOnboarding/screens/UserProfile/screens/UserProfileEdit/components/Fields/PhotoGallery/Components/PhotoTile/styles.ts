import { MARGIN } from '@components/shared/SortableList/config';
import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    borderRadius: dimensions[3],
    flex: 1,
    margin: MARGIN,
  },
  crossButton: {
    position: 'absolute',
    right: -3,
    top: -4,
  },
  image: {
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    flex: 1,
  },
  loader: { aspectRatio: 1, height: dimensions[10] },
  mainTag: { bottom: 8, left: 8, position: 'absolute' },
  photoPickerCards: {
    columnGap: dimensions[3],
    flexDirection: 'row',
    flex: 1,
    flexWrap: 'wrap',
    rowGap: dimensions[4],
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
    top: '40%',
  },
  scrim: {
    backgroundColor: colors._newColors.common.black,
    height: '100%',
    opacity: 0.6,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
