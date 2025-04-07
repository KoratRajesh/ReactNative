import { useNavigation } from '@react-navigation/native';
import { BookmarkIcon, PreferenceIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import type { NavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import styles from './styles';

const BookmarkAndPreferenceButton = () => {
  const navigation = useNavigation<NavigationProp>();
  const navigateToSettingsScreen = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: 'Preferences screen',
    // });
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
    });
  };

  const navigateToBookmark = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Bookmark button',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileBookmarks',
    });
  };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.buttonWrapper} onPress={navigateToBookmark}>
        <BookmarkIcon
          color={colors.primary.yaleBlue}
          size={dimensions[4]}
          strokeWidth={2.4}
        />
        <StyledText variant="b2-m">Bookmark</StyledText>
      </Pressable>
      <Pressable
        style={styles.buttonWrapper}
        onPress={navigateToSettingsScreen}
      >
        <PreferenceIcon
          color={colors.primary.yaleBlue}
          size={dimensions[4]}
          strokeWidth={2.4}
        />
        <StyledText variant="b2-m">Preference</StyledText>
      </Pressable>
    </View>
  );
};

export default BookmarkAndPreferenceButton;
