import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';
import { colors } from '@foundation';
import {
  useFetchInitData,
  useFetchMemesQuery,
  useFetchUgcProfile,
} from '@hooks';
import {
  MemeOfficerCard,
  UploadedMemeView,
} from '@navigation/flows/PostOnboarding/components';
import { useNavigation } from '@react-navigation/native';
import { NewUgcMeme } from '@types';
import { useCallback, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { EditProfileNavigationProp } from '../../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { CreateHandleBottomSheet } from '../../../../UserProfileOverview/components';
import styles from './styles';

const Memes = () => {
  const handleSheetRef = useRef<BottomSheetRef>(null);
  const navigation = useNavigation<EditProfileNavigationProp>();
  const { data: memes } = useFetchMemesQuery({ publishSection: 1 });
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
        if (initData && !initData?.ugcTncAccepted) {
          navigation.navigate('UGC', {
            screen: 'FcTnC',
            params: { showGuidelines: true },
          });
        } else {
          navigateToMemeProfile();
        }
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

  const onTapAddMemes = (
    images: {
      path: string;
      mime: string;
    }[]
  ) => {
    navigation.navigate('UGC', {
      screen: 'MemeTagging',
      params: { images },
    });
  };

  const hasMemes =
    ugcUser?.state !== 'NO_UGC_MEME_UPLOADED' && ugcMemes.length > 0;
  if (!hasMemes) return null;

  return (
    <View>
      <View style={styles.sectionDivider} />
      <View style={styles.wrapper}>
        <StyledText variant="h3">My life in memes</StyledText>
        <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
          Show off your vibe with your favourite memes
        </StyledText>
      </View>
      <Show
        when={hasMemes}
        fallback={
          <MemeOfficerCard
            flow="edit_profile"
            navigateToAddMemes={onTapAddMemes}
            navigateToCreateHandle={navigateToCreateHandle}
            navigateToMemeProfile={navigateToUgc}
            profileMemesCount={ugcMemes.length}
          />
        }
      >
        <UploadedMemeView data={ugcMemes.slice(0, 4)} />
      </Show>
      <BottomSheet ref={handleSheetRef} snapPoints={['36%']}>
        <CreateHandleBottomSheet
          closeBottomSheet={() => handleSheetRef.current?.dismiss()}
          onSuccess={navigateToMemeProfile}
        />
      </BottomSheet>
    </View>
  );
};

export default Memes;
