import { dimensions, gridSystem } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  carouselWrapper: {
    aspectRatio: 4 / 5,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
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
  loadingStyles: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  mediaStyles: {
    alignSelf: 'center',
    borderRadius: dimensions[3],
    height: dimensions[45],
    margin: dimensions[1],
    width: (Dimensions.get('screen').width - 16) / 2,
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
