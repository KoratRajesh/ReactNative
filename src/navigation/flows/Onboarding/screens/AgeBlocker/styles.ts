import { dimensions, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  btnWrapper: { gap: 16 },
  cardWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[7],
    padding: dimensions[4],
  },
  gif: { alignSelf: 'center', height: dimensions[29], width: dimensions[23] },
  text: { alignSelf: 'center' },
  titleWrapper: { gap: dimensions[4] },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
