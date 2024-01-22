import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { Platform } from 'react-native';
import { Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';

const AppRatingCard = () => {
  return (
    <View
      style={{
        backgroundColor: colors.paleBlue,
        borderRadius: 20,
        left: 20,
        width: Dimensions.get('screen').width - 40,
        flexDirection: 'row',
        marginTop: 12,
        marginBottom: 20,
        padding: 16,
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          flex: 1,

          justifyContent: 'center',
        }}
      >
        <StyledText
          variant="h4"
          style={{
            color: colors.vampireBlack,
          }}
        >
          Having fun Schmoozing?
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.onyxBlue,
          }}
        >
          {`Show some love on ${
            Platform.OS === 'ios' ? 'App' : 'Play'
          } store and let others find us too!`}
        </StyledText>
      </View>
      <View
        style={{
          alignItems: 'center',
        }}
      >
        <FastImage
          source={require('@images/delete-screen/rating-illustration.webp')}
          style={{
            // width: '100%',
            width: 66,
            height: 52,
          }}
        />
        <BaseButton label="Rate us 5 ⭐️" size="sm" />
      </View>
    </View>
  );
};

export default AppRatingCard;
