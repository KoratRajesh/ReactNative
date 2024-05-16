import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    gap: 0,
    paddingBottom: dimensions[8],
    paddingTop: dimensions[5],
  },
  footerButton: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
  },
  footerText: { color: colors._newColors.common.white },
  pipe: {
    alignSelf: 'center',
    borderColor: colors._newColors.typography.onyx,
    borderWidth: 1,
    height: 16,
  },
});

export { styles };
