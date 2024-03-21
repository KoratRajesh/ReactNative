import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footerButton: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  footerButtonWrapper: {
    flexDirection: 'row',
  },
  footerDivider: { backgroundColor: colors.onyx, height: 24, width: 1.2 },
  footerWrapper: {
    gap: dimensions[4],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  icon: { aspectRatio: 1, height: 12 },
  rejectionWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 12,
  },
});

export default styles;
