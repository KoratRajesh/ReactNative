import { Dimensions, StyleSheet } from 'react-native';

import { colors } from '@foundation';

const styles = StyleSheet.create({
  csQueryInitiationWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    paddingVertical: 12,
  },
  matchUserActionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    left: 20,
    marginTop: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: Dimensions.get('screen').width - 40,
  },
  otherUserWrapper: { alignSelf: 'flex-start' },
  selfWrapper: { alignSelf: 'flex-end' },
  wrapper: { marginTop: 0 },
});

export default styles;
