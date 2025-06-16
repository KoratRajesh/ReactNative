import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgDoodle: {
    bottom: 0,
    left: 0,
    opacity: 0.06,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
  },
  flatlist: {
    gap: 12,
    marginTop: 20,
    paddingBottom: 40,
    paddingHorizontal: 12,
  },
  header: {
    backgroundColor: colors.background.arcticBlue,
    paddingHorizontal: 20,
  },
  keyboardFrame: { flex: 1, gap: dimensions[2] },
  mailIcon: {
    aspectRatio: 1,
    width: 16,
  },
  mailText: { textAlign: 'center' },
  mailWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 16,
    gap: 20,
    justifyContent: 'center',
    marginBottom: 32,
    marginHorizontal: 20,
    paddingHorizontal: 12,
    paddingVertical: 20,
  },
  messageMedia: { borderRadius: 12, width: '100%' },
  playIcon: { aspectRatio: 1, width: 40 },
  playIconWrapper: {
    left: '45%',
    position: 'absolute',
    top: '45%',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
