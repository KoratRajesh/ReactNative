import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.8,
  },
  chatList: {
    alignItems: 'flex-start',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    width: '100%',
  },
  innerWrapper: {
    alignSelf: 'center',
    gap: 20,
    position: 'absolute',
    width: '100%',
  },
  tooltip: {
    alignItems: 'center',
    backgroundColor: colors._newColors.background.tidalGreen,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  topTipWrapper: {
    left: 50,
    transform: [{ rotateX: '180deg' }],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
