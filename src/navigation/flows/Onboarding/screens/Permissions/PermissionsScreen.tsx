import { useEffect } from 'react';
import { View } from 'react-native';
import { BaseButton, Divider, ScreenFrame, StyledText } from '@components';
import { ContactsTile, NotificationsTile, MediaTile } from './components';

import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { Props } from './types';
import { colors } from '@foundation';
import { NotificationManager } from '@managers';

const PermissionsScreen = ({ navigation }: Props) => {
  const { refetch } = useUserDetailsQuery();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const onPressSchmooze = async () => {
    await NotificationManager.requestPermission();
    navigation.navigate('MemeSwipeFUE');
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <View style={styles.innerWrapper}>
          <View style={{ gap: 12 }}>
            <StyledText style={styles.title} variant="h2">
              Get the most out of Schmooze
            </StyledText>
            <StyledText style={styles.description}>
              Permissions required to help Schmooze provide a tailored
              experience
            </StyledText>
          </View>
          <View style={styles.card}>
            <NotificationsTile />
            <Divider color={colors.dividerBlue} />
            <ContactsTile />
            <Divider color={colors.dividerBlue} />
            <MediaTile />
          </View>
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          label="Start Schmoozing"
          size="lg"
          onPress={onPressSchmooze}
        />
      </View>
    </ScreenFrame>
  );
};

export default PermissionsScreen;
