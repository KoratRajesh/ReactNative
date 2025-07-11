import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAIBotFeatureQuery, useAICreateChatroomMutation } from '@hooks';

import { AIFeatureData } from '@hooks/ai-bot/useAIBotFeatureQuery';
import FastImage from '@d11/react-native-fast-image';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { QueryKeyGenerator } from '@utils';
import { StyledText } from '@components';
import { UserProfile } from '@types';
import { borderRadii, colors } from '@foundation';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@providers';

const SexualWellnessCard = () => {
  const client = useQueryClient();
  const gender = client.getQueryData<UserProfile>(
    QueryKeyGenerator.SelfUser()
  )?.gender;

  const { data } = useAIBotFeatureQuery({});
  const { mutateAsync } = useAICreateChatroomMutation({});
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  return (
    <View style={styles.mainWrapper}>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/meme-swipe-screen/sw-bg.webp')}
          style={styles.bgImage}
        />
        <FastImage
          source={
            gender === 'Male'
              ? require('@images/meme-swipe-screen/sw-m.webp')
              : require('@images/meme-swipe-screen/sw-fm.webp')
          }
          style={{
            width: '100%',
            aspectRatio: 1340 / 1052,
          }}
        />
        <View style={styles.contentWrapper}>
          <View style={styles.iconWrapper}>
            <FastImage
              style={styles.icon}
              source={{
                uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/sexual-wellness-new.png',
              }}
            />
          </View>
          <StyledText
            variant="h1"
            style={{
              color: colors.primary.blueShadesBlue_9,
            }}
          >
            Sex Ed AI
          </StyledText>
          <StyledText
            variant="c1"
            style={{
              color: colors.typography.tDisabled,
              textAlign: 'center',
            }}
          >
            Curious or confused about sex, pleasure, and intimacy – Ask our
            Sexual Wellness AI
          </StyledText>
          <Pressable
            style={styles.buttonWrapper}
            onPress={async () => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.AIChat,
                eventName: 'Sexual Wellness Discovery clicked',
              });
              if (
                data?.chatroomDetails.chatroomMeta.sexualWellness?.chatroomId
              ) {
                navigation.navigate('AIBot', {
                  screen: 'AIChatScreen',
                  params: {
                    chatroomId:
                      data?.chatroomDetails.chatroomMeta.sexualWellness
                        .chatroomId,
                  },
                });
              } else {
                await mutateAsync({});
                const aiData = client.getQueryData<AIFeatureData>(
                  QueryKeyGenerator.AIBotData()
                );
                navigation.navigate('AIBot', {
                  screen: 'AIChatScreen',
                  params: {
                    chatroomId:
                      aiData?.chatroomDetails.chatroomMeta.sexualWellness
                        .chatroomId,
                  },
                });
              }
            }}
          >
            <StyledText
              style={{
                color: colors.greenShades.matchRecCard,
              }}
            >
              Try it now
            </StyledText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  buttonWrapper: {
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.greenShades.matchRecCard,
    borderRadius: 99999,
    borderWidth: 1.2,
    height: 36,
    marginTop: 24,
    padding: 8,
  },
  contentWrapper: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    marginTop: 'auto',
    paddingHorizontal: 20,
  },
  icon: {
    alignSelf: 'center',
    height: 35,
    width: 35,
  },
  iconWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  mainWrapper: {
    height: '100%',
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    flex: 1,
    overflow: 'hidden',
  },
});

export default SexualWellnessCard;
