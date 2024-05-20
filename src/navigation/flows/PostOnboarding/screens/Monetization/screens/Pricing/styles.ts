import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderTopColor: colors._newColors.monoVariants.chillGrey_2,
    borderTopWidth: 1.2,
    gap: 12,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },
  header: {
    flex: 1,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  metaText: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  paginationContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  readRecieptsText: {
    color: colors._newColors.primary.yaleBlue,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  termsText: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
