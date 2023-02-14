import { StyleSheet } from 'react-native';
import { dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  bottomLeftCloud: { bottom: '18%' },
  cloud: {
    height: dimensions[20],
    position: 'absolute',
    zIndex: -1,
  },
  topRightCloud: { top: '16%' },
  wrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    justifyContent: 'center',
  },
});

export default styles;
