import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  itemInfoWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
    width: '100%',
  },
  modalWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: 12,
    justifyContent: 'center',
    left: 20,
    padding: 24,
    position: 'absolute',
    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
