import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.4)';

const styles = StyleSheet.create({
  actionBar: {
    bottom: dimensions[4],
    paddingLeft: dimensions[3],
    position: 'absolute',
  },
  buttonWrapper: {
    backgroundColor: bg_color,
    borderRadius: dimensions[4],
    padding: dimensions[1.5],
  },
});

export default styles;
