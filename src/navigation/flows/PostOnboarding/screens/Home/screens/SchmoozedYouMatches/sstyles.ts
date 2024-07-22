import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  firstMatchTipWrapper: {
    bottom: 20,
    position: 'absolute',
    width: '100%',
    zIndex: 2,
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[10],
  },
  sectionContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
