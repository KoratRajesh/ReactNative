import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors._newColors.divider.dividerBlueDiv,
    height: 1.2,
    width: '100%',
  },
  iconImage: {
    height: 40,
    width: 40,
  },
  innerWrapper: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 12,
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.others.paleBlue,
    borderRadius: 12,
    gap: 12,
    justifyContent: 'center',
    marginHorizontal: 20,
    marginVertical: 12,
    paddingVertical: 12,
  },
});

export default styles;
