import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  matchUserActionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  otherUserWrapper: { alignSelf: 'flex-start' },
  selfWrapper: { alignSelf: 'flex-end' },
  wrapper: { marginTop: dimensions[3] },
});

export default styles;
