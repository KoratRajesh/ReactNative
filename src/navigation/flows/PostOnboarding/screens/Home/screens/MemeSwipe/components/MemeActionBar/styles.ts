import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.32)';

const styles = StyleSheet.create({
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
    marginLeft: 'auto',
  },
  buttonWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii['full'],
    height: dimensions[9],
    justifyContent: 'center',
  },
});

export default styles;
