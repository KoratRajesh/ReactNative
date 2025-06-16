import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    alignItems: 'center',
    borderRadius: borderRadii.xs,
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 2,
    paddingVertical: 2,
    zIndex: 1,
  },
  graphics: {
    aspectRatio: 1,
    height: 32,
  },
  infoWrap: {
    gap: 2,
  },
  insightText: {
    color: colors.common.white,
    fontSize: 8,
  },
  wrapper: {
    borderRadius: borderRadii.xs,
    justifyContent: 'center',
  },
});

export default styles;
