import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopNavIconButton, PreferenceIcon, StyledText } from '@components';
import { ContentLayer } from './components';
import { HeaderProfileButton } from '../../components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const SchmoozedYouMatchesScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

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
          <StyledText variant="h2">Schmoozed you</StyledText>
        </View>
        <TopNavIconButton
          size="md"
          icon={
            <PreferenceIcon color={colors.steelBlue} size={dimensions[4]} />
          }
          onPress={goToSettingsScreen}
        />
      </View>

      <ContentLayer />
    </View>
  );
};

export default SchmoozedYouMatchesScreen;
