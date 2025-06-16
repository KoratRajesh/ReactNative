import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 0.89, height: dimensions[9] },
  switch: { alignSelf: 'center' },
  textView: { flex: 1, gap: dimensions[1] },
  wrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[4],
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
