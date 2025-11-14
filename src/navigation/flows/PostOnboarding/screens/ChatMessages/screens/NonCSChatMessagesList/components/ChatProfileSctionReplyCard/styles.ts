import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  gif: {
    aspectRatio: 1 / 1,
    height: '100%',
  },
  media: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['xs'],
    height: dimensions[8],
    overflow: 'hidden',
  },
  name: { color: colors.typography.tDisabled },
  textContentWrapper: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  textMessage: { color: colors.typography.vampireBlack },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii['sm'],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
});

export default styles;
