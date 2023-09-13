import { Dimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  TopNavIconButton,
  PreferenceIcon,
  BottomSheet,
  BottomSheetRef,
  Show,
  OutlinedText,
} from '@components';
import { ContentLayer } from './components';
import { HeaderProfileButton } from '../../components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useEffect, useRef, useState } from 'react';
import { UgcProfileSheet } from '../../../MatchSuggestion/components';
import {
  MatchSuggestionsQueryData,
  useBlockUserMutation,
  useMatchSuggestionsQuery,
} from '@hooks';
import {
  OtherOptionsSheet,
  ReportOptionsSheetContent,
} from '../../../ChatMessages/screens/NonCSChatMessagesList/components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import Toast from 'react-native-toast-message';
import { AnalyticsManager, EventEnum } from '@managers';

const SchmoozedYouMatchesScreen = ({ navigation }: Props) => {
  const { data: matchList, isFetching } = useMatchSuggestionsQuery({
    select: (data) => data.schmoozedYouMatchList,
    notifyOnChangeProps: ['data'],
  });
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const { width, height } = Dimensions.get('screen');
  const snapPercent = ((width + 44 + 65) * 100) / height;

  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  };

  const goToSettingsScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Preferences screen',
    });
    navigation.navigate('Settings');
  };

  useEffect(() => {
    Toast.hide();
  }, []);

  const [hasReported, setHasReported] = useState(false);
  const ugcRef = useRef<BottomSheetRef>(null);
  const reportOptionsRef = useRef<BottomSheetRef>(null);
  const otherReportOptionsRef = useRef<BottomSheetRef>(null);
  const queryClient = useQueryClient();
  const { mutateAsync: unmatchMutate } = useBlockUserMutation({
    onSuccess: () => {
      const matchId = matchList![0]?.otherUserProfile.userId;

      reportOptionsRef.current?.dismiss();
      otherReportOptionsRef.current?.dismiss();
      queryClient.setQueryData<MatchSuggestionsQueryData>(
        QueryKeyGenerator.MatchUsers(),
        (data) => {
          console.log(
            data?.schmoozedYouMatchList[0].otherUserProfile.userId,
            matchId
          );
          if (data) {
            const updatedMatchList = data.schmoozedYouMatchList.filter(
              (matchData) => {
                return matchData.otherUserProfile.userId !== matchId;
              }
            );

            if (updatedMatchList.length !== data.schmoozedYouMatchList.length) {
              return {
                ...data,
                schmoozedYouMatchList: updatedMatchList,
              };
            }
          }
        }
      );
      otherReportOptionsRef.current?.close();
      reportOptionsRef.current?.dismiss();
      setHasReported(true);
      Toast.show({
        type: 'successToast',
        text1: 'Profile reported',
        text2: 'We will take appropriate actions',
      });
    },
  });

  const reportProfile = async (reason: string) => {
    console.log('reason', reason);
    if (reason == 'Other') {
      otherReportOptionsRef.current?.present();
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Report Profile',
        properties: {
          otherUserId: matchList
            ? matchList[0]?.otherUserProfile.userId ?? -1
            : -1,
          reason,
        },
      });
      await unmatchMutate({
        userId: matchList ? matchList[0]?.otherUserProfile.userId ?? -1 : -1,
        isReport: true,
        reportReason: reason,
        reportedFromFlow: 'match',
      });
    }
  };

  const onReportPress = () => reportOptionsRef.current?.present();
  // const hasMatches = !!matchList && matchList.length > 0;
  // useEffect(() => {

  // },[])

  return (
    <>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <HeaderProfileButton onPress={goToProfileScreen} />
          <View style={styles.headingWrapper}>
            <OutlinedText variant="h2-pro">Schmoozed you</OutlinedText>
          </View>
          <TopNavIconButton
            size="md"
            icon={
              <PreferenceIcon color={colors.steelBlue} size={dimensions[4]} />
            }
            onPress={goToSettingsScreen}
          />
        </View>

        <ContentLayer
          isFetching={isFetching}
          matchList={matchList ?? []}
          openUgcSheet={() => ugcRef.current?.present()}
          onReportPress={onReportPress}
        />
      </View>
      <Show when={!!matchList}>
        <BottomSheet
          ref={ugcRef}
          snapPoints={[`${snapPercent}%`]}
          backgroundComponent={({ ...props }) => (
            <UgcProfileSheet
              imageSource={matchList![0].otherUserProfile.userMedia[0].photoUrl}
              matchName={matchList![0].otherUserProfile.firstName}
              ugcData={matchList![0].otherUserProfile.ugcUserData}
              {...props}
            />
          )}
        >
          {/* TODO: change it later. We do not want anything here and our bottom sheet should be able to handle it */}
          <View />
        </BottomSheet>
      </Show>
      <BottomSheet ref={otherReportOptionsRef}>
        <OtherOptionsSheet
          onPressBack={() => otherReportOptionsRef.current?.close()}
          onPressSubmit={reportProfile}
        />
      </BottomSheet>
      <BottomSheet
        ref={reportOptionsRef}
        onDismiss={() => {
          if (hasReported) {
            navigation.goBack();
          }
        }}
      >
        <ReportOptionsSheetContent
          reportedFromFlow="match"
          onReport={reportProfile}
        />
      </BottomSheet>
    </>
  );
};

export default SchmoozedYouMatchesScreen;
