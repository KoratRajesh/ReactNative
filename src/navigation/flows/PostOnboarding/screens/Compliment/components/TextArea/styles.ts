import { StyleSheet } from 'react-native';
import { borderRadii, dimensions, textVariants } from '@foundation';

const styles = StyleSheet.create({
  iconView: { justifyContent: 'flex-end' },
  input: {
    ...textVariants.b1,
    flex: 1,
  },
  wrapper: {
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    padding: dimensions[2],
  },
});

export default styles;
