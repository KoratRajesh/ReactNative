import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.8)';

const styles = StyleSheet.create({
  text: {
    color: colors.common.white,
  },
  wrapper: {
    backgroundColor: bg_color,
    borderRadius: dimensions[5],
    paddingHorizontal: dimensions[1],
    paddingVertical: 2,
  },
});

export default styles;
