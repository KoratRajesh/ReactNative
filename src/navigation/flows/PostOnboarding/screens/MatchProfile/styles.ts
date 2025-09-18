import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  buttonsWrap: {
    gap: dimensions[1],
  },
  dismissChatroom: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[8],
    justifyContent: 'center',
  },
  dismissChatroomTitle: {
    color: colors.semantics.cinnamonRedRed_1,
  },
  refreshIcon: { transform: [{ rotate: '90deg' }] },
  rematchTitle: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  rematchWrapper: {
    backgroundColor: colors.typography.vampireBlack,
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
