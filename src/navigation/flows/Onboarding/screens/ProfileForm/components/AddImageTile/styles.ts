import { borderRadii, borderWidths, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii.lg,
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
