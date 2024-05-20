import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrow: { marginLeft: 'auto' },
  logo: { height: 26, width: 34 },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    elevation: 5,
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
    padding: 12,
    shadowColor: colors._newColors.common.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.15,
    width: Dimensions.get('screen').width - 32 - 40,
  },
});

export default styles;
