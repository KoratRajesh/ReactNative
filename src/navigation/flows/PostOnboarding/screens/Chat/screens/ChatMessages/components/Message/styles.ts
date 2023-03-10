import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const REACTION_HEIGHT = dimensions[4.5];

const styles = StyleSheet.create({
  otherUserReactionWrapper: { right: dimensions[1] },
  otherUserWrapper: { alignSelf: 'flex-start' },
  reactionWrapper: {
    bottom: -REACTION_HEIGHT / 2,
    position: 'absolute',
  },
  selfReactionWrapper: { left: dimensions[1] },
  selfWrapper: { alignSelf: 'flex-end' },
  wrapper: { marginTop: dimensions[3] },
});

export default styles;
