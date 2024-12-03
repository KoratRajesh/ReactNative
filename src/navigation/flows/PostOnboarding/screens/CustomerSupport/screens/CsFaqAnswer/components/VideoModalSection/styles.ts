import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  modalPlayIcon: {
    backgroundColor: colors.common.black + convertBase100ToHex(44),
    borderRadius: 9999,
    padding: 8,
    position: 'absolute',
    right: 12,
    top: 12,
  },
  modalVideo: { aspectRatio: 0.5, borderRadius: 20, width: '100%' },
  modalWrapper: { overflow: 'hidden' },
  playIcon: { aspectRatio: 1, width: 40 },
  playIconWrapper: {
    left: 50,
    position: 'absolute',
    top: 80,
    zIndex: 2,
  },
  video: { borderRadius: 12, height: 240, width: 135 },
});

export default styles;
