import {
  useChallengePhotoMutation,
  useCSChatRoomIdQuery,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useProfileProgress } from '../../hooks';
import { Props } from './types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { RejectedPhotoWrapper } from '@navigation/flows/Common';

const RejectedPhotoUploadScreen = ({ navigation, route }: Props) => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      incognitoStatus: data.incognitoStatus,
      humanFaceReviewState: data.humanFaceReviewState,
    }),
    notifyOnChangeProps: ['data'],
  });
  const navigateToCSChatRoom = () => {
    setIsUnread(false);
    setIsTooltipVisible(false);
    navigation.navigate('CustomerSupportChat', {
      profilePic: profilePics[0],
    });
    logEvent('Schmooze boo Button');
  };

  const [isUnread, setIsUnread] = useState(true);

  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const { profilePics, canChallenge } = route.params;

  const queryClient = useQueryClient();

  const { mutateAsync } = useChallengePhotoMutation({});
  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventName: eventName,
      eventType: EventEnum.OnboardingReUpload,
    });
  };

  useCSChatRoomIdQuery();

  const onPressIncognito = () => {
    navigation.navigate('Incognito');
    logEvent('Do not show click');
  };
  const onClickChallenge = () => {
    logEvent('Challenge Button');
    Alert.alert(
      'You are challenging the profile photo',
      'Our team will review the photo and get back to you soon',
      [
        {
          text: 'Cancel',
          onPress: () => {
            logEvent('Challenge Cancel Button');
          },
        },
        {
          text: 'Confirm',
          onPress: async () => {
            await mutateAsync({});
            logEvent('Challenge Confirm Button');
            navigation.navigate('Schmoozer', {
              profilePic: profilePics[0],
            });
            increaseProgress();
          },
        },
      ]
    );
  };

  useEffect(() => {
    const snapshot = firestore()
      .collection('user-profiles')
      .doc(`${userData?.userId ?? 0}`);

    const unsubscribe = snapshot.onSnapshot((doc) => {
      const data = doc.data();
      if (!data) return;
      const humanFaceReviewState = data['human_face_review_state'];
      if (
        humanFaceReviewState === 'APPROVED' &&
        humanFaceReviewState != userData?.humanFaceReviewState
      ) {
        queryClient.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (prev: UserProfile) => {
            return {
              ...prev,
              humanFaceReviewState: 'APPROVED',
            };
          }
        );
        if (data?.isMovieTvMusicEnabledInOnboarding) {
          navigation.navigate('WatchlistPreferences');
        } else {
          navigation.navigate('Schmoozer', {
            profilePic: profilePics[0],
          });
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [navigation, profilePics, queryClient, userData]);

  useEffect(() => {
    setTimeout(() => {
      setIsTooltipVisible(true);
    }, 0);
  }, []);

  const onClickUpload = () => {
    logEvent('Upload your photo');
    navigation.goBack();
  };

  return (
    <RejectedPhotoWrapper
      canChallenge={canChallenge}
      isTooltipVisible={isTooltipVisible}
      isUnread={isUnread}
      navigateToCSChatRoom={navigateToCSChatRoom}
      profilePics={profilePics}
      onClickChallenge={onClickChallenge}
      onClickUpload={onClickUpload}
      onPressIncognito={onPressIncognito}
    />
  );
};

export default RejectedPhotoUploadScreen;
