import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  caption: { color: colors.onyx },
  coin: {
    aspectRatio: 24 / 24.64,
    width: dimensions[6],
  },
  coinWrapper: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['md'],
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[7],
  },
  description: {
    color: colors.onyx,
    textAlign: 'center',
  },
  detailsWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  headerWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  image: {
    aspectRatio: 90 / 82,
    height: dimensions[23],
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
});

export default styles;
