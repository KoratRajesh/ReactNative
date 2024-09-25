import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: 9999,
    height: dimensions[5],
  },
  handleContainer: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: dimensions[3],
  },
  handleInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  verifyIcon: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  wrapper: {
    gap: 16,
    paddingHorizontal: 20,
  },
});

export default styles;
