/* eslint-disable */
import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

export const feedbackBottomSheetStyles = StyleSheet.create({
  bottomSection: {
    marginTop: dimensions[6],
  },
  buttonContainer: {
    marginTop: dimensions[6],
    width: '100%',
  },
  container: {
    flex: 1,
    paddingHorizontal: dimensions[4],
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
    marginVertical: dimensions[4],
    width: '100%',
  },
  footerText: {
    color: colors.typography.onyx,
  },
  itemText: {
    color: colors.typography.onyx,
    marginLeft: dimensions[2],
  },
  itemTouchable: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  listContainer: {
    marginTop: dimensions[6],
  },
  subtitleText: {
    color: colors.typography.onyx,
    marginTop: dimensions[2],
  },
});
