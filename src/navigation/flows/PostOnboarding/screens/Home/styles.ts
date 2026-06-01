import { StyleSheet } from 'react-native';

import { colors } from '@foundation';

const styles = StyleSheet.create({
  introLottie: {
    aspectRatio: 375 / 481,
    width: '100%',
  },
  introView: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    justifyContent: 'flex-end',
  },
  introWrap: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  wrapper: { backgroundColor: colors.common.transparent },
});

export default styles;
