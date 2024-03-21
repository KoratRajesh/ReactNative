import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  icon: {
    transform: [{ rotate: '180deg' }],
  },
  text: {
    color: colors.shadyGreen,
    flex: 1,
    textAlign: 'left',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.cardGreenColor,
    borderColor: colors.darkGreen,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
});

export default styles;
