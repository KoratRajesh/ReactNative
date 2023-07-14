import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    gap: dimensions[8.5],
    paddingBottom: dimensions[8],
    paddingTop: dimensions[5],
  },
  footerButton: { flexDirection: 'row', gap: 12 },
  footerText: { color: colors.white },
  pipe: {
    alignSelf: 'center',
    borderColor: colors.white,
    borderWidth: 1,
    height: 16,
  },
});

export { styles };
