import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  headerInfoWrap: {
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
  },
  infoSubTitleText: {
    color: colors.typography.blueDisabled,
  },
  infoTitleText: {
    color: colors.common.white,
  },
  innerInfoWrap: {
    flex: 1,
    gap: dimensions[2],
  },
  likeLottie: { aspectRatio: 1, height: dimensions[8] },
});

export default styles;
