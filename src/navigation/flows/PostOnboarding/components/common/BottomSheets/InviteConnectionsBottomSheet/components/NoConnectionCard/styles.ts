import { colors } from '@foundation';
import { StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  textWrapper: {
    color: colors.onyxBlue,
    flex: 1,
    flexWrap: 'wrap',
  },
  wrapper: {
    backgroundColor: colors.cardGreenColor,
    borderColor: colors.darkGreen,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 4,
    padding: 12,
    width: '100%',
  },
});

export default styles;
