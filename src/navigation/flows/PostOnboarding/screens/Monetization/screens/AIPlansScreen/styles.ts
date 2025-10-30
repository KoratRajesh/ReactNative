import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    elevation: 25,
    gap: dimensions[3],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: dimensions[1],
  },
  headerWrap: { bottom: 14, left: dimensions[5], position: 'absolute' },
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
  termsText: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  titleView: {
    alignItems: 'center',
    paddingBottom: dimensions[3],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
