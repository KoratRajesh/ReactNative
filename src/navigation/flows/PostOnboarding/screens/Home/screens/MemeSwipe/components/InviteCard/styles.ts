import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  buttonView: {
    marginBottom: dimensions[6.5],
    marginHorizontal: dimensions[5],
  },
  extraText: {
    marginBottom: dimensions[8],
    textAlign: 'center',
  },
  helpText: {
    marginBottom: dimensions[3],
    marginTop: dimensions[15],
    textAlign: 'center',
  },
  image: {
    borderRadius: dimensions[80],
    height: 184,
    width: 184,
  },
  imageContainer: {
    alignItems: 'center',
    marginTop: dimensions[6],
  },

  moreFunText: {
    paddingHorizontal: dimensions[4.5],
    paddingVertical: dimensions[2],
    textAlign: 'center',
  },
  moreFunView: {
    backgroundColor: colors.coolMint4,
    borderRadius: dimensions[3],
    marginBottom: dimensions[3],
    marginHorizontal: 14,
  },
  notifyText: {
    textAlign: 'center',
  },
  waitingListText: {
    marginBottom: dimensions[3],
    marginTop: dimensions[8],
    textAlign: 'center',
  },
});
