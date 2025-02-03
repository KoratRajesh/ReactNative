import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  feedbackDivider: {
    backgroundColor: colors.monoVariants.chillGrey_3,
    borderRadius: borderRadii['full'],
    height: dimensions[5],
    width: 1.2,
  },
  feedbackWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginLeft: 'auto',
  },
  textWrapper: {
    gap: dimensions[1],
  },
  title: {
    color: colors.primary.blueShadesBlue_4,
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: dimensions[3],
    gap: dimensions[2],
    padding: dimensions[4],
  },
});

export default styles;
