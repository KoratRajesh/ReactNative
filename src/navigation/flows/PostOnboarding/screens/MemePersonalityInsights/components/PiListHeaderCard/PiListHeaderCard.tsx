import { View } from 'react-native';
import styles from './styles';
import { QuestionIcon, StyledText } from '@components';
import { dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';
import UserPhotoNAppLogoRow from '../UserPhotoNAppLogoRow';

const PiListHeaderCard = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrap}>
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
          <QuestionIcon size={dimensions[4]} />
        </View>
        <StyledText style={styles.headerInfoText} variant="b2">
          Here’s what Schmooze learned about you from your meme swipes ✨
        </StyledText>
      </View>
    </View>
  );
};

export default PiListHeaderCard;
