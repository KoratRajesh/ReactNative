import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.widgetColor,
    borderRadius: borderRadii['md'],
    flexDirection: 'row',
    gap: dimensions[2],
    minHeight: dimensions[14],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2.5],
    shadowColor: colors.black + convertBase100ToHex(20),
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
});

export default styles;
