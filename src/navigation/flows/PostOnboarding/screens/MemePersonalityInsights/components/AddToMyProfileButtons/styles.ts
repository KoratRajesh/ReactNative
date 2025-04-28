import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonText: {
    color: colors.primary.blueShadesBlue_6,
  },
  buttonWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
  infoWrap: {
    transform: [{ rotate: '180deg' }],
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    height: dimensions[11],
    justifyContent: 'space-between',
    width: '100%',
  },
});

export default styles;
