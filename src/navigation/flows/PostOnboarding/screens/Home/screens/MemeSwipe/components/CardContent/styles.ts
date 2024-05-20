import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors._newColors.common.transparent,
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'flex-end',
    padding: dimensions[4],
  },
  loaderWrapper: {
    left: '40%',
    position: 'absolute',
    top: '40%',
    zIndex: 3,
  },
  lottie: {
    alignSelf: 'center',
    height: dimensions[15],
    width: dimensions[15],
  },
  media: { flex: 1 },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
