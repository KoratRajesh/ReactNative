import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  carouselWrapper: {
    aspectRatio: 4 / 5,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    width: '100%',
  },
  modalWrapper: {
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
});

export { styles };
