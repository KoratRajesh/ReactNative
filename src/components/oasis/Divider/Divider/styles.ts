import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.chillGrey3,
    borderRadius: borderRadii['2xs'],

    // Used height here instead of border because of a very thin white line.
    height: 2 * borderWidths['normal'],
    width: '100%',
  },
});

export default styles;
