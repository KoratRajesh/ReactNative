import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  allInsiteTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  allInsiteWrap: { gap: dimensions[3] },
  headerInfoText: {
    color: colors.typography.tDisabled,
  },
  headerTitleText: {
    color: colors.common.white,
  },
  titleImage: {
    aspectRatio: 260 / 40,
    height: dimensions[10],
    marginBottom: dimensions[3],
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingTop: dimensions[30],
  },
});

export default styles;
