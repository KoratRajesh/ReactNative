import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const COLOR_BG = '#F1F1F1';

const styles = StyleSheet.create({
  priceTile: {
    backgroundColor: COLOR_BG,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
});

export default styles;
