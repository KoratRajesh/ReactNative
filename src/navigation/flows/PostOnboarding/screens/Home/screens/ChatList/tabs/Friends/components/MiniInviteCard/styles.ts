import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrow: { marginLeft: 'auto' },
  logo: { height: 26, width: 34 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 12,
    elevation: 5,
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 2,
    padding: 12,
    shadowColor: colors.common.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.15,
  },
});

export default styles;
