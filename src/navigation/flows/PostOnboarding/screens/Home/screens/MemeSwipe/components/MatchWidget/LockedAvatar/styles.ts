import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  lock: {
    aspectRatio: 14 / 16,
    height: dimensions[3.5],
  },
  lockWrapper: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedAvatar: { flex: 1 },
  lockedAvatarWrapper: {
    aspectRatio: 1 / 1,
    flex: 1,
  },
});

export default styles;
