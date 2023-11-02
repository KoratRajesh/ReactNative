import { Dimensions, StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';
const bg_color = 'rgba(0,0,0,0.32)';
const styles = StyleSheet.create({
  IGhandle: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: dimensions[5],
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'flex-end',
    marginLeft: 'auto',
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[1] / 2,
    right: 12,
    top: 8,
  },
  actionBar: {
    bottom: dimensions[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
    position: 'absolute',
    width: '100%',
    zIndex: 1,
  },
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  pressablePlay: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[16],
    justifyContent: 'center',
    left: Dimensions.get('screen').width / 2 - dimensions[16],
    position: 'absolute',
    top: '40%',
    zIndex: 1,
  },
  topGradient: {
    height: 48,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
});

export { styles };
