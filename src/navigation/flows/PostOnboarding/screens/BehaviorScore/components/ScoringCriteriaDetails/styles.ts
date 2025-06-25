import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  newColors,
} from '@foundation';

const styles = StyleSheet.create({
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardDescription: {
    color: newColors.typography.typographyOnyxBlue,
  },
  cardImage: {
    height: dimensions[25],
    width: '100%',
  },
  cardLeft: {
    flex: 1,
    gap: dimensions[2],
    padding: dimensions[3],
  },
  cardRight: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    justifyContent: 'center',
    width: dimensions[23],
  },
  cardTitle: {
    color: colors.typography.vampireBlack,
  },
  cardTitleWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  criteriaDetailWrap: {
    gap: dimensions[6],
  },
  infoCard: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    gap: dimensions[3],
    overflow: 'hidden',
  },
  infoCardWrapper: {
    gap: dimensions[3],
  },
  insideWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  meterIcon: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  nameShimmer: {
    height: dimensions[2],
    width: dimensions[15],
  },
  progressText: {},
  progressWrapper: {
    alignItems: 'center',
  },
  statusPill: {
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thin,
    paddingHorizontal: dimensions[1],
    paddingVertical: 1,
  },
  wrapper: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
