import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const REACTION_HEIGHT = dimensions[4.5];

const styles = StyleSheet.create({
  otherUserReactionWrapper: { right: dimensions[1] },
  reactionWrapper: {
    bottom: -REACTION_HEIGHT / 2,
    position: 'absolute',
  },
  selfReactionWrapper: { left: dimensions[1] },
});

export default styles;
