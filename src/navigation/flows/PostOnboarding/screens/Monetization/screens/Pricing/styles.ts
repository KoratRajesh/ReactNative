import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.white,
    elevation: 4,
    gap: 12,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[2],
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 1,
    shadowRadius: 2,
  },
  header: {
    flex: 1,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  metaText: {
    color: colors.onyxBlue,
    textAlign: 'center',
  },
  paginationContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  readRecieptsText: {
    color: colors.blueTypo,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  termsText: {
    color: colors.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
