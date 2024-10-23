import { StyleSheet } from 'react-native';
import { colors } from '@foundation';
const styles = StyleSheet.create({
  profileImage: {
    aspectRatio: 1,
    borderRadius: 18,
    width: 36,
  },
  verificationIcon: {
    bottom: -4,
    height: 18,
    position: 'absolute',
    right: -2,
    width: 18,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 12,
    width: '100%',
  },
});
export default styles;
