import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrap: StyleSheet.absoluteFillObject,
  contentWrapper: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  insight: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  media: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.xs,
    height: dimensions[8],
    overflow: 'hidden',
  },
  promptIcon: {
    height: dimensions[5],
    width: dimensions[7],
  },
  specificType: {
    alignItems: 'center',
    aspectRatio: 1,
    borderRadius: 4,
    height: dimensions[8],
    justifyContent: 'center',
    overflow: 'hidden',
  },
  textContentWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  textMessage: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii['sm'],
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: dimensions[1],
    marginTop: dimensions[3],
    padding: dimensions[3],
  },
});

export default styles;
