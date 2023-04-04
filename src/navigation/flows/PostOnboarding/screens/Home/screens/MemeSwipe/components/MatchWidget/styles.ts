import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white + convertBase100ToHex(52),
    borderRadius: borderRadii['md'],
    flexDirection: 'row',
    gap: dimensions[4],
    minHeight: dimensions[14],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2.5],
  },
});

export default styles;
