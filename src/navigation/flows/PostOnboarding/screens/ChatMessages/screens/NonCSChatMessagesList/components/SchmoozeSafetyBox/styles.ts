import { colors } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';

const styles = StyleSheet.create({
  safetyImageWrapper: {
    height: 36,
    width: 32,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.paleBlue,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    left: 20,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,

    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
