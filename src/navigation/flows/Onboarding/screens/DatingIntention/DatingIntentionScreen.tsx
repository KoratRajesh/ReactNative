import { AnalyticsManager, EventEnum } from '@managers';
import { DatingGoals, DatingIntentionTile } from './components';
import { FlatList, View } from 'react-native';
import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useFetchInitData,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';

import { FlowName } from '@api/v1/auth/types';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DatingIntentionScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const [selectedIntention, setSelectedIntention] = useState<DatingGoals>();
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const { data } = useFetchInitData({
    select: (data) => data.datingIntentionChoicesWithDescription,
  });
  const { data: userData } = useUserDetailsQuery();

  const { isLoading, mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('datingIntentions');
    },
  });
  const { data: welcomeData } = useWelcomeApiQuery();
  const flowName = userData?.flowName;
  const isAdUser =
    userData?.flowName === FlowName.EXPLORE_MODE ||
    userData?.flowName === FlowName.LOW_EFFORT;
  const submitHandler = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingDatingIntention,
      eventName: 'Continue button',
      properties: {
        dating_intention: selectedIntention?.title,
        source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
        onboarding_mode: userData?.flowName,
      },
    });
    storeStepStatusLocally('datingIntentions', {
      datingIntentions: selectedIntention?.title,
    });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { datingIntentions: sortedDI, ...storedValues } =
      getFailedKeysWithValues('datingIntentions');
    mutateAsync({
      isOnboarding: true,
      onboardingStatus: 'DATINGINTENTIONS',
      datingIntentions: selectedIntention?.title,
      ...storedValues,
    });
    // navigation.navigate(config.DatingIntention[flowName as string].screen);
    if (flowName === FlowName.EXPLORE_MODE) {
      navigation.navigate('OnboardingLocation');
    } else {
      console.log('navigate to voice input about_me');
      if (flowName === FlowName.LOW_EFFORT) {
        navigation.navigate('NotificationPermission', {
          showProgress: true,
        });
      } else {
        navigation.navigate('VoiceInput', {
          type: 'about_me',
        });
      }
    }
  };

  const onSelectIntention = (item) => {
    setSelectedIntention(item);
  };

  const hasCheck = useRef(false);
  useEffect(() => {
    if (hasCheck.current) return;
    if (userData?.datingIntentions) {
      const selectedObject = data?.find(
        (item) => item.title === userData?.datingIntentions
      );
      if (selectedObject) {
        setSelectedIntention(selectedObject);
        hasCheck.current = true;
      }
    }
  }, [data, userData]);

  const renderItem = ({ item }) => {
    return (
      <DatingIntentionTile
        goal={item}
        isSelected={item.title === selectedIntention?.title}
        onPress={() => onSelectIntention(item)}
      />
    );
  };
  const getTitle = useCallback(() => {
    if (isAdUser) {
      return <StyledText variant="h2">What are your dating goals?</StyledText>;
    }
    return <StyledText variant="h3">💌 What are your dating goals?</StyledText>;
  }, [isAdUser]);
  const getSubTitle = useCallback(() => {
    if (isAdUser) {
      return (
        <StyledText
          style={{ color: colors.typography.typoSecondary }}
          variant="b2-m"
        >
          Let us know what you’re into to find your kind of people
        </StyledText>
      );
    }
    return (
      <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
        Let us know what you’re into to find your kind of people
      </StyledText>
    );
  }, [isAdUser]);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <View style={{ marginBottom: 4 }}>
            <ProfileProgressBar
              flowName={userData?.flowName}
              stepName="DatingIntention"
            />
          </View>
          <View style={{ gap: dimensions[2], marginVertical: 4 }}>
            {getTitle()}
            {getSubTitle()}
          </View>
          <FlatList
            ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
            contentContainerStyle={styles.flatListContent}
            data={data}
            renderItem={renderItem}
          />
          <View
            style={[
              styles.buttonWrapper,
              { paddingBottom: bottom + dimensions[4] },
            ]}
          >
            <PrimaryButton
              isDisabled={!selectedIntention}
              isLoading={isLoading}
              label="Continue"
              onPress={submitHandler}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default DatingIntentionScreen;
