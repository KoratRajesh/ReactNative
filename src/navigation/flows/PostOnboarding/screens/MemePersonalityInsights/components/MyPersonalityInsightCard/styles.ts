import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    borderRadius: borderRadii.md,
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    zIndex: 1,
  },
  graphics: {
    height: dimensions[18],
  },
  infoWrap: {
    gap: dimensions[6],
  },
  wrapper: {
    borderRadius: borderRadii.md,
    flexGrow: 1,
    justifyContent: 'center',
  },
});

export default styles;
