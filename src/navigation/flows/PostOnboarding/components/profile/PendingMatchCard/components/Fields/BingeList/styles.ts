import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    borderTopLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[3],
  },
  image: {
    borderRadius: borderRadii['xs'],
    flex: 1,
    overflow: 'hidden',
  },
  tile: {
    aspectRatio: 1 / 1.5,
    marginRight: dimensions[3],
    width: 115,
  },
  tileName: { color: colors._newColors.typography.onyx },
  tileWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  title: {
    color: colors._newColors.typography.vampireBlack,
    paddingLeft: dimensions[4],
  },
  wrapperStyles: { height: dimensions[40] },
});

export default styles;
