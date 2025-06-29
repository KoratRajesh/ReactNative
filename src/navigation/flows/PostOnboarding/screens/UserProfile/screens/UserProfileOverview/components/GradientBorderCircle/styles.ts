import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  progressBg: {
    ...StyleSheet.absoluteFillObject,
  },
  progressInfoView: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  progressView: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[12],
    overflow: 'hidden',
    padding: 2,
  },
});

export default styles;
