import { Divider, StarIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable } from 'react-native';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import styles from './styles';

const AppRatingCard = ({ onPressRate }) => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Give rating</StyledText>
      <View style={styles.insideWrapper}>
        <View style={styles.innerWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/delete-screen/rating-illustration.webp')}
            style={styles.homieImage}
          />
          <View style={styles.titleTextContainer}>
            <StyledText variant="b2-m">
              Having fun Schmoozing? Show some love on Play store
            </StyledText>
          </View>
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <Pressable style={styles.footerWrap} onPress={onPressRate}>
          <View style={styles.footer}>
            <StarIcon size={dimensions[4]} />
            <StyledText style={{ color: colors.primary.yaleBlue }}>
              Rate us 5
            </StyledText>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default AppRatingCard;
