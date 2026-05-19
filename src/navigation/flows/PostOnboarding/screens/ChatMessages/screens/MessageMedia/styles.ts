import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  backBtn: {
    borderColor: colors.primary.yaleBlue,
    borderRadius: 30,
    borderWidth: 1.2,
    padding: 8,
  },
  captionWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(60),
    bottom: 0,
    justifyContent: 'flex-start',
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 40,
    position: 'absolute',
    width: '100%',
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  image: {
    flex: 1,
    width: '100%',
  },
  mediaWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  videoControlWrapper: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(40),
    flexDirection: 'row',
    height: 80,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    width: '100%',
  },
  wrapper: {
    backgroundColor: colors.typography.vampireBlack,
    flex: 1,
    gap: dimensions[2.5],
  },
});

export default styles;
