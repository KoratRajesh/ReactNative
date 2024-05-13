import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const SELECTED_COLOR = '#1576B8';

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[3],
  },
  selectedChipBar: {
    backgroundColor: colors.blueTypo,
    borderRadius: borderRadii['2xl'],
    bottom: 0,
    height: dimensions[0.5],
    position: 'absolute',
    width: dimensions[25],
  },
  selectedChipText: { color: SELECTED_COLOR },
  wrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export default styles;
