import { StyleSheet } from 'react-native';
import { colors } from '@foundation';
const styles = StyleSheet.create({
  profileImage: {
    borderRadius: 18,
    height: 36,
    width: 36,
  },
  verificationIcon: {
    bottom: -2,
    height: 16,
    position: 'absolute',
    right: -2,
    width: 16,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },
});
export default styles;
