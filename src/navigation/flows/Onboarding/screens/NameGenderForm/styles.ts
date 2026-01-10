import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonContainer: {
    bottom: 0,
    padding: dimensions[5],
    position: 'absolute',
    right: 0,
  },
  buttonWrapper: {
    bottom: 32,
    left: 0,
    minHeight: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    right: 0,
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  form: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: dimensions[8],
  },
  gender: {
    width: '100%',
  },
  metaText: {
    gap: dimensions[2],
    marginTop: dimensions[4],
  },
  modalIconWrap: {
    height: dimensions[8],
    width: dimensions[8],
  },
  name: {
    width: '100%',
  },
});

export { styles };
