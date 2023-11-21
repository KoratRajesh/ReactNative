import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BaseButton, Show, StyledText } from '@components';
import { useUnfilledSections } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/hooks';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import styles from './styles';
const texts = {
  PROMPT: `Write a bit about yourself. A catchy prompt can spark great conversations!`,
  SHOWS:
    'Schmoozers really hit it off talking about the shows they like. Add yours too!',
  MUSIC:
    'Schmoozers really hit it off talking about the music they like. Add yours too!',
};

const TipsCard = () => {
  const [isProfileUpdateTip, setIsProfileUpdateTip] = useState(
    Math.random() > 0.5
  );
  useFocusEffect(
    useCallback(() => {
      setIsProfileUpdateTip(Math.random() > 0.5);
    }, [])
  );

  const { list } = useUnfilledSections();
  const getRandomText = (options) => {
    // Shuffle the array to make the selection random
    const shuffledOptions = options.sort(() => Math.random() - 0.5);

    // Pick the first item from the shuffled array
    const selectedOption = shuffledOptions[0];

    // Return the corresponding text
    return texts[selectedOption];
  };
  const randomText = getRandomText(list);

  const cardLabel = isProfileUpdateTip
    ? randomText
    : 'You can tune the memes based on your preference';
  const buttonLabel = isProfileUpdateTip
    ? 'Update profile'
    : 'Update meme preference';

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const openProfileEditOrMemeVibe = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: isProfileUpdateTip
        ? 'Update profile'
        : 'Update meme preference',
    });
    if (isProfileUpdateTip) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { incognitoStatus: false },
      });
    } else {
      navigation.navigate('MemePreferences', {});
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/Tips.webp')}
          style={{ height: 20, aspectRatio: 1 }}
        />
        <StyledText style={styles.cardHeaderText} variant="b2-m">
          Tips & tricks
        </StyledText>
      </View>
      <View style={styles.cardContentWrapper}>
        <View style={styles.cardContent}>
          <Show
            when={isProfileUpdateTip}
            fallback={
              <FastImage
                source={require('@images/schmoozed-you-matches-screen/memesFrog.webp')}
                style={styles.memesImage}
              />
            }
          >
            <FastImage
              source={require('@images/schmoozed-you-matches-screen/profile-edit.webp')}
              style={styles.editProfileImage}
            />
          </Show>
          <StyledText style={styles.cardDescription} variant="b2-m">
            {cardLabel}
          </StyledText>
        </View>

        <View>
          <BaseButton
            label={buttonLabel}
            size="sm"
            onPress={openProfileEditOrMemeVibe}
          />
        </View>
      </View>
    </View>
  );
};

export default TipsCard;
