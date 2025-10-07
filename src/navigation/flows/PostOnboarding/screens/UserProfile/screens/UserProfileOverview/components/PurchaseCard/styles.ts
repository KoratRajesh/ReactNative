import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  managePremium: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingVertical: dimensions[2],
  },
  managePremiumWrap: {
    alignItems: 'center',
  },
  premiumIcon: {
    aspectRatio: 1,
    width: 22,
  },
  scrollWrapper: {
    gap: 8,
    paddingBottom: dimensions[3],
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    flex: 1,
  },
});

export default styles;
