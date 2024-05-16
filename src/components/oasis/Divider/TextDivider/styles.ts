import { borderRadii, colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dividerLine: {
    borderRadius: borderRadii['sm'],
    flex: 1,
    height: stroke['md'],
  },
  dividerText: { color: colors._newColors.typography.onyx },
  dividerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
