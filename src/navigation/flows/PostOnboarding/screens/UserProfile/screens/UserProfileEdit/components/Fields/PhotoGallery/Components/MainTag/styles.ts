import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(5,5,5,0.5)';

const styles = StyleSheet.create({
  text: {
    color: colors.common.white,
  },
  wrapper: {
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    padding: dimensions[1],
  },
});

export default styles;
