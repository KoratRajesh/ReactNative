import { PlusIcon, PrimaryButton, Radio, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  View,
  StyleSheet,
  Pressable,
} from 'react-native';
import CardFrame from '../../../MemeSwipe/components/CardFrame';

import { colors, dimensions } from '@foundation';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import Toast from 'react-native-toast-message';
import { InterestSelectionCard } from '../intrests';
import { useNavigation } from '@react-navigation/native';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
export interface Props {
  isFirstCard: boolean;
}

const duration = 3000;

const ReligionSelectionCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const [showIntrestCard, setShowIntrestCard] = useState(false);
  const [selectedItem, setSelectedItem] = useState('');
  const { data: userData } = useUserDetailsQuery();
  const { mutateAsync, isLoading } = useUserDetailsMutation({
    onSuccess: () => {
      if (!userData?.interests?.length) {
        setShowIntrestCard(true);
      } else {
        queryClient.setQueryData(
          QueryKeyGenerator.SwipeableMemes(),
          (oldData: SwipeableContentQueryData | undefined) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              list: oldData.list.filter(
                (item) => item.bucket !== 'religion_selection_card'
              ),
            };
          }
        );
      }
    },
    onError: () => {
      Toast.show({
        text1: 'Failed to save religious beliefs. Please try again later.',
        type: 'warningToast',
      });
    },
  });
  const religions = [
    'Hindu',
    'Muslim',
    'Christian',
    'Sikh',
    'Jain',
    'Atheist',
    'Prefer not to say',
  ];
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName: 'Global AI Search appeared',
      });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);
  if (showIntrestCard) {
    return <InterestSelectionCard isFirstCard={isFirstCard} />;
  }
  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <ImageBackground
        source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
        style={styles.topGradientBg}
      >
        {showIntrestCard ? (
          <View style={styles.wrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/intrests-card.webp')}
              style={styles.headerImage}
            />
            <StyledText
              variant="h2"
              style={{
                color: colors.typography.typoWhite,
                textAlign: 'center',
                marginHorizontal: dimensions[4],
              }}
            >
              Adding interests improves your profile visibility
            </StyledText>
            <StyledText
              variant="b2"
              style={{
                color: colors.typography.blueDisabled,
                marginHorizontal: dimensions[10],
                textAlign: 'center',
              }}
            >
              Add hobbies & flaunt your vibe
            </StyledText>
            <View style={styles.infoWrap} />
            <View style={{ width: '60%', marginTop: dimensions[2] }}>
              <PrimaryButton
                icon={<PlusIcon color={colors.common.white} />}
                label="Add your interests"
                size="xl"
                variant="blue"
                onPress={() => {
                  navigation.navigate('Interests', {
                    mode: 'add',
                    source: 'Meme Swipe',
                  });
                }}
              />
            </View>
          </View>
        ) : (
          <View style={styles.wrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/user-profile-edit-screen/religious-beliefs.webp')}
              style={styles.headerImage}
            />
            <StyledText
              style={{ color: colors.typography.typoWhite }}
              variant="h3"
            >
              Add Religious Belief
            </StyledText>
            <StyledText
              variant="b2-m"
              style={{
                color: colors.typography.typoWhite,
                marginHorizontal: dimensions[3],
                textAlign: 'center',
              }}
            >
              Find matches with similar religious beliefs. If this is important,
              we recommend updating it
            </StyledText>
            <View style={styles.infoWrap}>
              {religions.map((item) => (
                <Pressable
                  key={item}
                  style={{ flexDirection: 'row', gap: dimensions[3] }}
                  onPress={() => setSelectedItem(item)}
                >
                  <Radio isSelected={selectedItem === item} />
                  <StyledText
                    style={{
                      color:
                        selectedItem === item
                          ? colors.primary.blueShadesBlue_5
                          : colors.typography.typoWhite,
                    }}
                  >
                    {item}
                  </StyledText>
                </Pressable>
              ))}
            </View>
            <View style={{ width: '90%', marginTop: dimensions[2] }}>
              <PrimaryButton
                isLoading={isLoading}
                label="Save"
                size="lg"
                variant="blue"
                onPress={() => {
                  mutateAsync({ religiousBelief: selectedItem });
                }}
              />
            </View>
          </View>
        )}
        <View style={styles.progressContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </ImageBackground>
    </CardFrame>
  );
};

export default ReligionSelectionCard;

const styles = StyleSheet.create({
  cardFrame: { borderWidth: 0 },
  headerImage: {
    aspectRatio: 1,
    height: 48,
  },
  infoWrap: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    gap: dimensions[5],
    justifyContent: 'center',
    marginTop: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[2],
    justifyContent: 'center',
  },
});
