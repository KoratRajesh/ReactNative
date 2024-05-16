import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  leaves: {
    height: 41,
    opacity: 0.5,
    width: 17,
  },
  text: {
    color: colors._newColors.common.white,
    flexWrap: 'wrap',
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    width: '80%',
  },
});

export default styles;
