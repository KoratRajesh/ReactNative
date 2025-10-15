import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionsWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    gap: dimensions[1],
    marginRight: dimensions[3],
    padding: dimensions[2],
  },
  backgroundWrapper: StyleSheet.absoluteFillObject,
  buttonWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
    paddingVertical: dimensions[2],
  },
  crossButton: { position: 'absolute' },
  floatingButton: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    height: 44,
    justifyContent: 'center',
    marginBottom: -22,
    overflow: 'hidden',
    right: 12,
    zIndex: 2,
  },
  floatingIcon: {
    aspectRatio: 1,
    height: dimensions[6],
    marginTop: 4,
  },
  icon: { aspectRatio: 1, height: dimensions[4.5] },
  wrapper: {
    alignItems: 'flex-end',
    flex: 1,
    gap: 10,
    justifyContent: 'flex-end',
  },
});

export { styles };
