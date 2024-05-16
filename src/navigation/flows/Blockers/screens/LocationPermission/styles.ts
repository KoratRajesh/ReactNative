import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    gap: dimensions[2],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  contentText: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[7],
  },
  description: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  innerWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  locationDisk: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    width: dimensions[60],
  },
});

export default styles;
