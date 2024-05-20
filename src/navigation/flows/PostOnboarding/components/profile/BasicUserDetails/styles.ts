import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  name: { color: colors._newColors.common.white },
  namePronounsWrapper: { gap: dimensions[1] },
  nameWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  pronouns: { color: colors._newColors.monoVariants.chillGrey_4 },
  wrapper: { gap: dimensions[3] },
});

export default styles;
