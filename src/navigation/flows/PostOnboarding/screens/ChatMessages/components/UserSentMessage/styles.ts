import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const REACTION_HEIGHT = dimensions[4.5];

const styles = StyleSheet.create({
  otherUserReactionWrapper: { left: dimensions[5] },
  reactionWrapper: {
    bottom: -REACTION_HEIGHT,
    position: 'absolute',
  },
  selfReactionWrapper: { right: dimensions[3] },
});

export default styles;
