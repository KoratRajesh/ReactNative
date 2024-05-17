import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  altEmail: { color: colors._newColors.typography.onyx },
  emailWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderColor: colors._newColors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    padding: 12,
  },
  existingEmailWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mail: { aspectRatio: 1, height: 20 },
  wrapper: {
    gap: 12,
  },
});

export default styles;
