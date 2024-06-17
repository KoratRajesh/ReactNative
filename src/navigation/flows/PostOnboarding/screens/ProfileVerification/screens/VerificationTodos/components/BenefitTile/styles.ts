import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(255, 255, 255, 0.12)';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, width: 32 },
  text: { color: colors.common.white, flex: 1 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[4],
  },
});

export default styles;
