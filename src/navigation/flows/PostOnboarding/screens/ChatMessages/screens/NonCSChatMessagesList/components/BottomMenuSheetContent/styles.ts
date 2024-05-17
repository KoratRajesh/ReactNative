import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[4],
  },
  divider: {
    backgroundColor: colors._newColors.background.arcticBlue,
    height: stroke['md'],
    width: '100%',
  },
});

export default styles;
