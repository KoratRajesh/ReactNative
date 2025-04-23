import { borderRadii, dimensions } from '@foundation';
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
    borderRadius: borderRadii.lg,
    height: '100%',
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
    zIndex: 1,
  },
  graphics: {
    height: dimensions[12],
  },
  infoWrap: {
    gap: dimensions[2],
    paddingVertical: dimensions[3],
  },
  wrapper: {
    borderRadius: borderRadii.lg,
    flexGrow: 1,
    justifyContent: 'center',
  },
});

export default styles;
