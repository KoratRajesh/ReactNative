import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const REACTION_HEIGHT = dimensions[4.5];

const styles = StyleSheet.create({
  bubbleWrapper: { marginTop: dimensions[3] },
  otherUserBubbleWrapper: { alignSelf: 'flex-start' },
  otherUserReactionWrapper: { right: dimensions[1] },
  reactionWrapper: {
    bottom: -REACTION_HEIGHT / 2,
    position: 'absolute',
  },
  selfBubbleWrapper: { alignSelf: 'flex-end' },
  selfReactionWrapper: { left: dimensions[1] },
});

export default styles;
