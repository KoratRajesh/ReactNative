import { newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: newColors.primary.primaryBlueShadesBlue_10,
    borderColor: newColors.divider.dividerWhiteDiv,
    borderRadius: 16,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    padding: 6,
  },
});

export default styles;
