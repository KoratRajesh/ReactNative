import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrow: { marginLeft: 'auto' },
  logo: { height: 26, width: 34 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 2,
    padding: 12,
  },
});

export default styles;
