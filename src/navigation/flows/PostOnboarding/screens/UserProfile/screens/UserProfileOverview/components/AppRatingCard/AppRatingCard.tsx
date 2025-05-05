import { Divider, StarIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable } from 'react-native';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import styles from './styles';

const AppRatingCard = ({ onPressRate }) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.innerWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/delete-screen/rating-illustration.webp')}
          style={styles.homieImage}
        />
        <View style={styles.titleTextContainer}>
          <StyledText variant="h4">Having fun Schmoozing</StyledText>

          <StyledText style={styles.title} variant="b2-m">
            Show some love on Play store and let others find us too!
          </StyledText>
        </View>
      </View>
      <Divider color={colors.divider.dividerWhiteDiv} />
      <Pressable style={styles.footer} onPress={onPressRate}>
        <StarIcon size={dimensions[4]} />
        <StyledText style={{ color: colors.primary.yaleBlue }}>
          Rate us 5
        </StyledText>
      </Pressable>
    </View>
  );
};

export default AppRatingCard;
