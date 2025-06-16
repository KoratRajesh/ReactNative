import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  creatorImage: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 50,
    position: 'absolute',
  },
  creatorImageFrame: {
    aspectRatio: 1.2,
    height: dimensions[16],
  },
  creatorInfo: {
    flex: 1,
    gap: dimensions[1],
  },
  creatorInfoView: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInfoWrap: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  info: {
    color: colors.typography.vampireBlack,
  },
  knowMore: {
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    verticalAlign: 'middle',
  },
});

export default styles;
