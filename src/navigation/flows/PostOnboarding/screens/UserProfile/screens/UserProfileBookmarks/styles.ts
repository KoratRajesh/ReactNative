import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  carouselWrapper: {
    aspectRatio: 4 / 5,
    width: '100%',
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  imageStyle: {
    borderRadius: dimensions[3],
    flex: 1,
  },
  innerWrapper: {},
  mediaStyles: {
    borderRadius: dimensions[3],
    flex: 1,
    height: dimensions[45],
    margin: dimensions[1],
  },
  modalWrapper: {
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export { styles };
