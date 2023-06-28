import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopNavIconButton, OutlinedText, PreferenceIcon } from '@components';
import { ContentLayer } from './components';
import { HeaderProfileButton } from '../../components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const SchmoozedYouMatchesScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileEdit' });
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
            Schmoozed you
          </OutlinedText>
        </View>
        <TopNavIconButton
          icon={<PreferenceIcon size={dimensions[3.5]} />}
          size="md"
          onPress={goToSettingsScreen}
        />
      </View>

      <ContentLayer />
    </View>
  );
};

export default SchmoozedYouMatchesScreen;
