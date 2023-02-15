import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.neumGrey1,
    padding: dimensions[4],
  },
  buttonContent: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  buttonText: { color: colors.white },
});

export default styles;
