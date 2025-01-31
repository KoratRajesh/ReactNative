import { View } from 'react-native';
import { OutlinedText, PreferenceIcon, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { Props } from './types';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';

const Header = ({ goToProfileScreen, goToSettingsScreen }: Props) => {
  return (
    <View style={styles.header}>
      <HeaderProfileButton onPress={goToProfileScreen} />
      <View style={styles.headingWrapper}>
        <OutlinedText variant="h2-pro">Schmoozed you</OutlinedText>
      </View>
      <TopNavIconButton
        size="md"
        icon={
          <PreferenceIcon
            color={colors.primary.yaleBlue}
            size={dimensions[5]}
          />
        }
        onPress={goToSettingsScreen}
      />
    </View>
  );
};

export default Header;
