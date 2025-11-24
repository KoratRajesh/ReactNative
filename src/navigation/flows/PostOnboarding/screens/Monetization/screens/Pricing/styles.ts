import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    borderTopColor: colors.monoVariants.chillGrey_2,
    borderTopWidth: 1.2,
    gap: 12,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },
  header: {
    flex: 1,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  lottie: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  lottieWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  metaText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  paginationContainer: {
    alignItems: 'center',
    height: 30,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  paginationInside: {
    flexDirection: 'row',
    gap: 8,
  },
  readRecieptsText: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  termsText: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
