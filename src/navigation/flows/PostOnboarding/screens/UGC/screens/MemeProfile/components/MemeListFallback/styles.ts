import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  catBox: {
    bottom: -20,
    height: 138,
    left: (Dimensions.get('screen').width - 138) / 2,
    width: Dimensions.get('screen').width / 2,
  },
  metaText: { textAlign: 'center' },
  textWrapper: { flex: 1, gap: 12, paddingHorizontal: 20 },
  wrapper: {
    flex: 1,
    gap: 8,
    top: Dimensions.get('screen').height / 2 - 138,
  },
});

export default styles;
