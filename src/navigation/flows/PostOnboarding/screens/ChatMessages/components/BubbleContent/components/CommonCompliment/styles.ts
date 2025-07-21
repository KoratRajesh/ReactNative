import { borderRadii } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentAsset: {
    aspectRatio: 3 / 4,
    borderRadius: borderRadii.sm,
    width: '100%',
  },
  playIcon: {
    aspectRatio: 1,
    height: 40,
    left: '40%',
    position: 'absolute',
    top: '35%',
  },
});

export default styles;
