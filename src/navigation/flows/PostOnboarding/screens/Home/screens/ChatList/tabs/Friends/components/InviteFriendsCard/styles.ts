import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  caption: { color: colors._newColors.typography.onyx },
  coin: {
    aspectRatio: 24 / 24.64,
    width: dimensions[6],
  },
  coinWrapper: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['md'],
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[6],
  },
  description: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  detailsWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  headerWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  image: {
    aspectRatio: 2,
    borderRadius: dimensions[3],
    flex: 1,
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['lg'],
    borderWidth: 0,
    gap: dimensions[6],
    marginHorizontal: dimensions[4],
    marginTop: 2,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
    shadowColor: colors._newColors.common.black + convertBase100ToHex(10),
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
});

export default styles;
