import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.8,
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  itemWrapper: { alignItems: 'center', paddingVertical: dimensions[5] },
  optionWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
