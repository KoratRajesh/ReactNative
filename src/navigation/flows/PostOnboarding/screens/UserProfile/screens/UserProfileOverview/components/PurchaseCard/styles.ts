import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  managePremium: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingVertical: dimensions[3],
  },
  managePremiumWrap: {
    alignItems: 'center',
  },
  premiumIcon: {
    aspectRatio: 1,
    width: 20,
  },
  scrollWrapper: {
    gap: 8,
    paddingBottom: dimensions[4],
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: dimensions[4],
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
  },
});

export default styles;
