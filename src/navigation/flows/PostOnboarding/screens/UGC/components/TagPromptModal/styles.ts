import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    flex: 1,
    opacity: 0.7,
  },
  btnWrapper: {
    alignSelf: 'flex-end',
  },
  innerWrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  textWrapper: { flex: 1, gap: 12 },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
