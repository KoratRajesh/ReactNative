import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_9,
    gap: dimensions[2],
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },

  footerText: { textAlign: 'center' },
});

export { styles };
