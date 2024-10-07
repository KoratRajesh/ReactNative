import { StyleSheet } from 'react-native';
import { colors } from '@foundation';
const styles = StyleSheet.create({
  profileImage: {
    aspectRatio: 1,
    borderRadius: 18,
    width: 32,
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
    paddingBottom: 28,
    paddingHorizontal: 16,
    paddingTop: 12,
    width: '100%',
  },
});
export default styles;
