import { borderRadii } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  blurView: {
    flex: 1,
  },
  blurViewWrap: {
    borderRadius: borderRadii.sm,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  fullWidthWidget: {
    height: 70,
  },
  undoWidget: {
    borderBottomRightRadius: 0,
    borderRightWidth: 0,
    borderTopRightRadius: 0,
    flex: 1,
  },
  undoWrap: {
    bottom: 0,
    justifyContent: 'center',
    left: 20,
    minHeight: 50,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  wrapper: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
  },
});

export default styles;
