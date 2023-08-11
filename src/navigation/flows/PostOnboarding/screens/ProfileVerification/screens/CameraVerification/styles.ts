import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  action: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  faceImage: {
    aspectRatio: 1,
    height: dimensions[7],
  },
  header: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'flex-start',
    paddingHorizontal: dimensions[4],
    width: '100%',
  },
  instructionWrapper: {
    alignContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    // flex: 1,
    width: '100%',
  },
  instructions: {
    fontSize: 20,
    position: 'absolute',
    textAlign: 'center',
    top: 25,
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[3],
    width: '100%',
  },
});

export default styles;
