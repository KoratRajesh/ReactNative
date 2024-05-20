import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  answer: {
    color: colors._newColors.typography.vampireBlack,
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[5],
  },
  buttonWrapper: { alignSelf: 'flex-start' },
  cardWrapper: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: borderRadii['sm'],
    gap: dimensions[1],
    paddingHorizontal: dimensions[0],
    paddingVertical: dimensions[0],
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderTopLeftRadius: borderRadii['sm'],
    borderTopRightRadius: borderRadii['sm'],
    flexDirection: 'row',
    padding: dimensions[4],
  },
  headerText: {
    color: colors._newColors.typography.onyx,
    flex: 1,
  },
  prompt: {
    color: colors._newColors.typography.onyx,
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
  },
  wrapper: { gap: dimensions[7] },
});

export default styles;
