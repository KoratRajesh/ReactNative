import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chatWithUsContainer: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 16,
    borderWidth: 1.2,
    gap: 20,
    paddingHorizontal: 12,
    paddingVertical: 20,
  },
  helpline: {
    height: 16,
    width: 16,
  },
});

export default styles;
