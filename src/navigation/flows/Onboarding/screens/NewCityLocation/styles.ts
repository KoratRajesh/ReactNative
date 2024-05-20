import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    borderRadius: 20,
    marginBottom: 32,
    marginHorizontal: 20,
    overflow: 'hidden',
  },
  cardWrapper: {
    backgroundColor: colors._newColors.others.paleBlue,
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 20,
    width: '100%',
  },
  locationIcon: { aspectRatio: 1, height: 100 },
  lottieWrapper: { aspectRatio: 1 / 0.835, width: '100%' },
});

export default styles;
