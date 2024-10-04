import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const REACTION_HEIGHT = dimensions[4.5];

const styles = StyleSheet.create({
  linkIcon: {
    height: dimensions[3],
    width: dimensions[3],
  },
  linkWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  otherUserReactionWrapper: { left: dimensions[5] },
  reactionWrapper: {
    bottom: -REACTION_HEIGHT,
    position: 'absolute',
  },
  retry: {
    height: 20,
    width: 20,
  },
  selfReactionWrapper: { right: dimensions[3] },
});

export default styles;
