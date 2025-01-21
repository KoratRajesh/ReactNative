import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.4)';

const styles = StyleSheet.create({
  actionBar: {
    bottom: dimensions[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
    position: 'absolute',
    width: '100%',
  },
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginLeft: 'auto',
  },
  buttonWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: dimensions[4],
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[1.5],
  },
  flatBtnWrapper: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: dimensions[4],
    gap: dimensions[1],
    padding: dimensions[1.5],
  },
});

export default styles;
