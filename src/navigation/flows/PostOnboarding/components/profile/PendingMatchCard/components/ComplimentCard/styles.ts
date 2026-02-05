import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentText: {
    flex: 1,
    flexWrap: 'wrap',
  },
  image: {
    borderRadius: dimensions[1.5],
    width: dimensions[11],
  },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  interestIconWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.xs,
    justifyContent: 'center',
    width: dimensions[11],
  },
  promptWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingRight: dimensions[4],
  },
  wrapper: {
    flexDirection: 'column',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    // paddingVertical: dimensions[4],
  },
});

export default styles;
