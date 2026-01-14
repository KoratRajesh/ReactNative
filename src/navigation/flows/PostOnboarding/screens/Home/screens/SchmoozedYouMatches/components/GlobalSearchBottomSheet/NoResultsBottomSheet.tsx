import { View } from 'react-native';

import { BottomSheetMeta } from '@api/v3/matches/types';
import { BellIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';

export const NoResultsBottomSheet = ({
  bottomSheetMeta,
}: {
  bottomSheetMeta?: BottomSheetMeta;
}) => {
  console.log('>>bottomSheetMeta', bottomSheetMeta);
  return (
    <View
      style={{
        gap: 12,
        alignContent: 'center',
        justifyContent: 'center',

        padding: 12,
      }}
    >
      <FastImage
        source={require('@images/schmoozed-you-matches-screen/no-results.png')}
        style={{
          height: 40,
          width: 40,
          alignSelf: 'center',
        }}
      />
      <StyledText
        numberOfLines={4}
        variant="h3"
        style={{
          textAlign: 'center',
        }}
      >
        {bottomSheetMeta?.title}
      </StyledText>
      <StyledText
        variant="b2-m"
        style={{
          textAlign: 'center',
          color: colors.typography.onyx,
        }}
      >
        {bottomSheetMeta?.body}
      </StyledText>
      {!!bottomSheetMeta?.notifyMeBoxMeta?.show && (
        <View
          style={{
            flexDirection: 'row',
            gap: 12,
            flex: 1,
            padding: 12,
            backgroundColor: colors.greenShades.gShadesGreen_10,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BellIcon color={colors.primary.blueShadesBlue_1} size={24} />
          <StyledText
            variant="b1-m"
            style={{
              flex: 1,
              color: colors.primary.blueShadesBlue_1,
            }}
          >
            Notified you once we find someone.
          </StyledText>
        </View>
      )}
    </View>
  );
};
