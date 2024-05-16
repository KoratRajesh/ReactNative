import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';
import { colors } from '@foundation';
import {
  useFetchInitData,
  useFetchMemesQuery,
  useFetchUgcProfile,
  useUserDetailsQuery,
} from '@hooks';
import { MemeOfficerCard } from '@navigation/flows/PostOnboarding/components';
import { UgcMemesField } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import { useNavigation } from '@react-navigation/native';
import { NewUgcMeme } from '@types';
import { useCallback, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { EditProfileNavigationProp } from '../../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { CreateHandleBottomSheet } from '../../../../UserProfileOverview/components';

const Memes = () => {
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { data: memes } = useFetchMemesQuery({ publishSection: 1 });
  const { data } = useUserDetailsQuery();
  const { data: initData } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
    notifyOnChangeProps: ['data'],
  });
  const ugcMemes = useMemo(() => {
    if (!memes) return [];
    return memes.pages.flatMap((page) => page.items as NewUgcMeme[]);
  }, [memes]);
  const totalMemes = useMemo(() => {
    if (!memes) return 0;
    return memes.pages[0].totalCount;
  }, [memes]);
  const navigateToCreateHandle = () => {
    handleSheetRef.current?.present();
  };

  const navigateToMemeProfile = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'My Memes',
    });
    navigation.navigate('UGC', {
      screen: 'MemeProfile',
      params: { canGoBack: true },
    });
  }, [navigation]);

  const navigateToUgc = useCallback(() => {
    if (!ugcUser) {
      return;
    }
    if (ugcUser.type === 'UGC_FEATURED_CREATOR') {
      if (ugcUser.handleName) {
        navigateToMemeProfile();
      } else {
        handleSheetRef.current?.present();
      }
    } else if (ugcUser.type === 'UGC_NORMAL_CREATOR') {
      if (initData && !initData?.ugcTncAccepted) {
        navigation.navigate('UGC', { screen: 'TnC' });
      } else {
        navigateToMemeProfile();
      }
    }
  }, [initData, navigateToMemeProfile, navigation, ugcUser]);

  return (
    <View>
      <Show
        when={ugcUser?.state !== 'NO_UGC_MEME_UPLOADED' && ugcMemes.length > 0}
        fallback={
          <View>
            {ugcUser ? (
              <View style={{ gap: 20 }}>
                <View style={{ gap: 4 }}>
                  <StyledText variant="h3">My life in memes</StyledText>
                  <StyledText
                    style={{ color: colors._newColors.typography.onyx }}
                    variant="b2-m"
                  >
                    Show off your sense of humor to your matches
                  </StyledText>
                </View>
                <MemeOfficerCard
                  navigateToCreateHandle={navigateToCreateHandle}
                  navigateToMemeProfile={navigateToUgc}
                  navigateToAddMemes={(images) => {
                    navigation.navigate('UGC', {
                      screen: 'MemeTagging',
                      params: { images },
                    });
                  }}
                />
              </View>
            ) : null}
          </View>
        }
      >
        <UgcMemesField
          data={ugcMemes.slice(0, 4)}
          flow="edit-profile"
          otherUserId={data?.userId ?? 0}
          ownerName={data?.firstName ?? ''}
          totalCount={totalMemes}
          variant={'blue'}
        />
      </Show>
      <BottomSheet
        ref={handleSheetRef}
        enablePanDownToClose={false}
        snapPoints={['100%']}
      >
        <CreateHandleBottomSheet
          closeBottomSheet={() => handleSheetRef.current?.dismiss()}
          onSuccess={navigateToMemeProfile}
        />
      </BottomSheet>
    </View>
  );
};

export default Memes;
