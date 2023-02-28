import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  bubbleWrapper: { marginTop: dimensions[3] },
  otherUserBubbleWrapper: { alignItems: 'flex-start' },
  selfBubbleWrapper: { alignItems: 'flex-end' },
});

export default styles;
