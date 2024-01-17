import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  topWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: 16,
    elevation: 5,
    gap: 8,
    padding: 16,
    shadowColor: colors.black + convertBase100ToHex(40),
    shadowOffset: {
      height: 1,
      width: 1,
    },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    width: '100%',
  },
});

export default styles;
