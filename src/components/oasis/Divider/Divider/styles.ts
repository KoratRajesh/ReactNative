import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: borderRadii['2xs'],

    // Used height here instead of border because of a very thin white line.
    height: borderWidths['normal'],
    width: '100%',
  },
});

export default styles;
