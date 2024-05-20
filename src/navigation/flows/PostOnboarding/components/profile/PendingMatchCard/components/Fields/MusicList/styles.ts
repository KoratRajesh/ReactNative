import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    borderTopLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[3],
  },
  title: {
    color: colors._newColors.typography.vampireBlack,
    paddingLeft: dimensions[4],
  },
});

export default styles;
