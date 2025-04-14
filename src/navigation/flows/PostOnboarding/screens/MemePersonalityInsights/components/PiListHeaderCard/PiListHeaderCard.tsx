import { Pressable, View } from 'react-native';
import { QuestionIcon, StyledText } from '@components';

import FastImage from 'react-native-fast-image';
import UserPhotoNAppLogoRow from '../UserPhotoNAppLogoRow';
import { dimensions } from '@foundation';
import styles from './styles';

const PiListHeaderCard = ({ onPressInfo }) => {
  return (
    <View>
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-personality-insights/pi_title.webp')}
          style={styles.titleImage}
        />
        <UserPhotoNAppLogoRow size={44} />
      </View>
      <View style={styles.allInsiteWrap}>
        <View style={styles.allInsiteTitle}>
          <StyledText style={styles.headerTitleText} variant="h4">
            All insights
          </StyledText>
          <Pressable onPress={onPressInfo}>
            <QuestionIcon size={dimensions[4]} />
          </Pressable>
        </View>
        <StyledText style={styles.headerInfoText} variant="b2">
          Here’s what Schmooze learned about you from your meme swipes ✨
        </StyledText>
      </View>
    </View>
  );
};

export default PiListHeaderCard;
