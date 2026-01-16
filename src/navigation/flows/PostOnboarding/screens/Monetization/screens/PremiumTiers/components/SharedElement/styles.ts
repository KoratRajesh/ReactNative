import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  featureRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  featureRowIcon: {
    aspectRatio: 1,
    height: 20,
  },
  featureRowText: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  heartDivider: {
    alignSelf: 'center',
    height: 4,
    opacity: 0.5,
    width: 100,
  },
  infoIconWrap: {
    paddingHorizontal: dimensions[1.5],
    paddingVertical: 5,
    transform: [{ rotate: '180deg' }],
  },
  planTitleWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  whatsIncluded: {
    color: colors.common.white,
    textAlign: 'center',
  },
});

export default styles;
