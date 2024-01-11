import { StyledText } from '@components';
import { colors } from '@foundation';
import { Dimensions, View } from 'react-native';

const AppRatingCard = () => {
  return (
    <View
      style={{
        backgroundColor: colors.paleBlue,
        borderRadius: 20,
        left: 20,
        width: Dimensions.get('screen').width - 40,
        flexDirection: 'row',
      }}
    >
      <View>
        <StyledText>Having fun Schmoozing?</StyledText>
        <StyledText>
          Show some love on Play store and let others find us too!
        </StyledText>
      </View>
    </View>
  );
};

export default AppRatingCard;
