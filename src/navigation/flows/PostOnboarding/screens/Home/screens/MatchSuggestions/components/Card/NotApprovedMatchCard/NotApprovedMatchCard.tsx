import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';

import { Button, EditIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';

import type { MatchSuggestionScreenNavigationProp } from '../../../types';

const NotApprovedMatchCard = () => {
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const navigateToEditProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
  };

  return (
    <LinearGradient
      colors={[colors.black, colors.darkBlueLight]}
      style={styles.wrapper}
    >
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h2">
          Update Profile Picture
        </StyledText>
        <View style={styles.descriptionWrapper}>
          <Image
            source={require('@images/match-recommendation-screen/update-pic.webp')}
            style={styles.image}
          />
          <StyledText style={styles.description} variant="b2-m">
            Please upload a profile picture that shows your face clearly to be
            able to see match recommendations.
          </StyledText>
        </View>
      </View>

      <Button
        colorScheme="yellow"
        icon={<EditIcon size={dimensions[4]} />}
        label="Edit profile"
        variant="primary"
        onPress={navigateToEditProfileScreen}
      />
    </LinearGradient>
  );
};

export default NotApprovedMatchCard;
