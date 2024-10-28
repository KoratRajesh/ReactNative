import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dragBar: {
    borderRadius: 12,
    height: 6,
    width: 60,
  },
  dragbarContainer: {
    alignItems: 'center',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 2,
    justifyContent: 'center',
    paddingVertical: 8,
    width: '100%',
  },
  sheetContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    bottom: 0,
    elevation: 20,
    position: 'absolute',
    width: '100%',
  },
});

export default styles;
