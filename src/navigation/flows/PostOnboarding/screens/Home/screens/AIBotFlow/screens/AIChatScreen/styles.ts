import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiTyping: {
    alignSelf: 'center',
    height: 32,
    width: 160,
  },
  avatar: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: dimensions[8],
    width: 32,
  },
  avatarHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingRight: 8,
  },
  gradient: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    elevation: 10,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    paddingLeft: 20,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  keyboardFrame: {},
  menu: {
    marginRight: 8,
    padding: 4,
    transform: [{ rotate: '90deg' }],
  },
  promptSuggestionWrapper: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    paddingHorizontal: 20,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  tooltip: {
    left: 40,
    position: 'absolute',
    top: 98,
  },
});

export default styles;
