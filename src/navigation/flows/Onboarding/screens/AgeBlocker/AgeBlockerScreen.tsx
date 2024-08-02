import { ActivityIndicator, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, ScreenFrame, StyledText, TextButton } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useAuth } from '@hooks';

import styles from './styles';
import { Props } from './types';
import { useEffect, useState } from 'react';
import { useRealm } from '@realm/react';
import { AnalyticsManager, EventEnum } from '@managers';

const AgeBlocker = ({ navigation }: Props) => {
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  const [isLoading, setIsLoading] = useState(false);
  const onPressContinue = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Continue button',
    });
    navigation.navigate('NotificationPermission');
  };
  const realm = useRealm();
  const onPressLogoutDelete = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'pressed delete',
    });
    setIsLoading(true);
    await deleteAccountFromServer('UNDERAGE', realm);
    setIsLoading(false);
  };

  const { data: ageBlocker } = useAppAssets({
    select: (data) => data.other['underage-blocker'],
  });

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Appeared blocker',
    });
  }, []);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.cardWrapper}>
          <FastImage
            resizeMode="contain"
            source={{ uri: ageBlocker }}
            style={styles.gif}
          />
          <View style={{ gap: 12, alignItems: 'center' }}>
            <StyledText style={{ textAlign: 'center' }} variant="h3">
              Looks like you are under 18
            </StyledText>
            <StyledText
              style={{ textAlign: 'center', color: colors.typography.onyx }}
            >
              Regulations don’t allow dating. But we can still find you friends
              under 18
            </StyledText>
          </View>
          <View style={styles.btnWrapper}>
            <BaseButton
              label="Find friends under 18"
              onPress={onPressContinue}
            />
            <View style={{ alignSelf: 'center' }}>
              <TextButton
                iconPosition="left"
                label={!isLoading ? 'Logout & delete' : 'Deleting...'}
                icon={
                  isLoading ? (
                    <ActivityIndicator
                      color={colors.primary.yaleBlue}
                      size={'small'}
                    />
                  ) : null
                }
                onPress={onPressLogoutDelete}
              />
            </View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AgeBlocker;
