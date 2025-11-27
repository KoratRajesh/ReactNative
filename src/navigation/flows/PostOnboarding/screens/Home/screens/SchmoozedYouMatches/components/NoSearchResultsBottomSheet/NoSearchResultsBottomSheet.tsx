import { BellIcon, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import { colors } from '@foundation';

const NoSearchResultsBottomSheet = ({ searchTerm }: { searchTerm: string }) => {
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
        style={{
          textAlign: 'center',
        }}
      >{`"${searchTerm}"`}</StyledText>
      <StyledText
        style={{
          textAlign: 'center',
        }}
      >
        No results found for your search.
      </StyledText>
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
          style={{
            flex: 1,
          }}
        >
          Your preference is saved. We will notify once we find someone.
        </StyledText>
      </View>
    </View>
  );
};

export default NoSearchResultsBottomSheet;
