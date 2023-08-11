import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const DIVIDER_COLOR = '#DEEDF7';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: DIVIDER_COLOR,
    flex: 1,
    height: 1.2,
    // eslint-disable-next-line react-native/sort-styles
    borderRadius: 4,
    /**
     * dimensions[13] is avatar image's width and dimensions[2.5] is gap b/w avatar and
     * name/message.
     */
    marginLeft: dimensions[13] + dimensions[2.5],
  },
});

export default styles;
