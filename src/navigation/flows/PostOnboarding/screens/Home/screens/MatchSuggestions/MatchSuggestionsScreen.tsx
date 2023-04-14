import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  IconButton,
  OutlinedText,
  PreferenceIcon,
  StyledText,
} from '@components';
import { ContentLayer } from './components';
import { HeaderProfileButton } from '../../components';

import { useRefetchMatchOnNewDay } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MatchSuggestionsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  useRefetchMatchOnNewDay();

  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };

  const goToSettingsScreen = () => {
    navigation.navigate('Settings');
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.header}>
        <HeaderProfileButton onPress={goToProfileScreen} />
        <View style={styles.headingWrapper}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Matchrecs
          </OutlinedText>
        </View>
        <IconButton
          icon={<PreferenceIcon size={dimensions[3.5]} />}
          size="md"
          onPress={goToSettingsScreen}
        />
      </View>

      <View style={styles.taglineWrapper}>
        <StyledText style={styles.tagline} variant="b2-m">
          Based on your sense of humor
        </StyledText>
      </View>

      <ContentLayer />
    </View>
  );
};

export default MatchSuggestionsScreen;
