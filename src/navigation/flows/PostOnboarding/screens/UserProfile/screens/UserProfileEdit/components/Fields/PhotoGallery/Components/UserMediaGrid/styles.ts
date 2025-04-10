import { MARGIN } from '@components/shared/SortableList/config';
import { borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderStyle: 'dashed',
    flex: 1,
    justifyContent: 'center',
    margin: MARGIN,
  },
  crossButton: {
    position: 'absolute',
    right: -3,
    top: -4,
  },
  image: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    flex: 1,
  },
  loader: { aspectRatio: 1, height: dimensions[10] },
  mainTag: { bottom: 8, left: 8, position: 'absolute' },
  nonEmptyCard: {
    backgroundColor: colors.common.white,
    borderWidth: borderWidths.normal,
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
    // top: '40%',
  },
  scrim: {
    backgroundColor: colors.common.black,
    height: '100%',
    opacity: 0.6,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
