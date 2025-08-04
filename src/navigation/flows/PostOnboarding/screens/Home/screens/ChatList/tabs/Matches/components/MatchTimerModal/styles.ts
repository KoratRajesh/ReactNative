import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.8,
  },
  innerWrapper: {
    alignSelf: 'center',
    gap: dimensions[3],
    paddingHorizontal: dimensions[2.5],
    position: 'absolute',
    width: '100%',
  },
  tooltip: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: dimensions[2],
    padding: dimensions[3],
  },
  topTipWrapper: {
    left: 40,
    transform: [{ rotateX: '180deg' }],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
