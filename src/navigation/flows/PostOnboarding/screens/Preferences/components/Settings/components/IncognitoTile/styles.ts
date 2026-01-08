import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, height: dimensions[5] },
  infoIconWrap: {
    padding: dimensions[1],
    top: 1,
    transform: [{ rotate: '180deg' }],
  },
  switch: { alignSelf: 'center' },
  textView: { flex: 1, gap: dimensions[1] },
  titleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[0.5],
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[4],
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
