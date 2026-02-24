import { BellIcon, StyledText } from '@components';
import { Dimensions, View } from 'react-native';

import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const NoMatchesState = () => {
  return (
    <View
      style={{
        flexDirection: 'column',
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 20,
        gap: 12,
      }}
    >
      <StyledText
        style={{
          textAlign: 'center',
          color: colors.common.white,
        }}
      >
        Matches not available. They will be shown here once available.
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 12,
          borderRadius: 20,
          backgroundColor: colors.common.white + convertBase100ToHex(10),
        }}
      >
        <BellIcon color={colors.background.tidalGreen} />
        <StyledText
          style={{
            color: colors.background.tidalGreen,
          }}
        >
          Notify me
        </StyledText>
      </View>
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
        }}
      >
        {[1, 2, 3].map((item) => {
          return (
            <View
              key={item.toString()}
              style={{
                width: (Dimensions.get('window').width - 40 - 20) / 3,
                aspectRatio: 3 / 4,
                borderRadius: 20,
                backgroundColor:
                  item == 3
                    ? colors.common.white + convertBase100ToHex(10)
                    : colors.common.white + convertBase100ToHex(4),
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

export default NoMatchesState;
