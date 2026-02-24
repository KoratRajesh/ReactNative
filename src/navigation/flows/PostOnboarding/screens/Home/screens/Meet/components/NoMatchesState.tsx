import { BellIcon, StyledText, TickIcon } from '@components';
import { Dimensions, Pressable, View } from 'react-native';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const NoMatchesState = ({
  onPressNotifyMe,
  isNotifyClicked,
}: {
  onPressNotifyMe: () => void;
  isNotifyClicked?: boolean;
}) => {
  return (
    <View
      style={{
        flexDirection: 'column',
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 20,
        gap: 20,
        paddingTop: 8,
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
      <Pressable
        disabled={isNotifyClicked}
        style={{
          flexDirection: 'row',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 12,
          borderRadius: 20,
          backgroundColor: colors.common.white + convertBase100ToHex(10),
          opacity: isNotifyClicked ? 0.6 : 1,
        }}
        onPress={onPressNotifyMe}
      >
        {isNotifyClicked ? (
          <TickIcon color={colors.typography.blueDisabled} />
        ) : (
          <BellIcon color={colors.background.tidalGreen} />
        )}
        <StyledText
          style={{
            color: isNotifyClicked
              ? colors.background.blueDisabled
              : colors.background.tidalGreen,
          }}
        >
          {isNotifyClicked ? 'Will notify you' : 'Notify me'}
        </StyledText>
      </Pressable>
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
