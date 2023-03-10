import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  media: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['xs'],
    height: dimensions[8],
  },
  name: { color: colors.philippineGray },
  textContentWrapper: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  textMessage: { color: colors.vampireBlack },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.chillGrey1,
    borderRadius: borderRadii['sm'],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
});

export default styles;
