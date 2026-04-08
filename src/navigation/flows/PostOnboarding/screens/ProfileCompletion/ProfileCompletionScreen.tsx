import { StyleSheet, View } from 'react-native';
import { PROFILE_COMPLETION_FIELDS, isFieldFilled } from './utils';
import Toast from 'react-native-toast-message';
import {
  BioField,
  CollegeField,
  DrinkingField,
  Footer,
  Header,
  HeightField,
  HometownField,
  InterestsField,
  LanguagesField,
  MoviesShowsField,
  PhotosField,
  PlaylistField,
  PromptsField,
  PronounField,
  ReligiousBeliefsField,
  SmokingField,
  VerificationField,
  WorkField,
} from './components';
import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import type { Props, RenderedComponentProps } from './types';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ProfileCompletionFieldType } from '../UserProfile/types';
import { ScrollView } from 'react-native-gesture-handler';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import type { SaveUserProfileAPIInputData } from '@api/v2/users/profiles/types';
import { AnalyticsManager, EventEnum } from '@managers';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';
import type { UserProfile } from '@types';
import {
  Field,
  useFieldsAnalytics,
} from '../UserProfile/screens/UserProfileEdit/components/Fields/utils';

const FIELD_TITLE_MAP: Record<ProfileCompletionFieldType, string> = {
  photos: 'Photos',
  pronoun: 'Pronoun',
  work: 'Work',
  college: 'College',
  hometown: 'Hometown',
  languages: 'Languages',
  religiousBeliefs: 'Religious Beliefs',
  height: 'Height',
  drinking: 'Drinking',
  smoking: 'Smoking',
  interests: 'Interests',
  moviesShows: 'Movies / Shows',
  playlist: 'Playlist',
  bio: 'Bio',
  prompts: 'Prompts',
  verification: 'Verification',
};

const ANALYTICS_FIELD_MAP: Partial<Record<ProfileCompletionFieldType, Field>> =
  {
    hometown: 'Hometown',
    languages: 'Languages',
    drinking: 'Drinking',
    smoking: 'Smoking',
    height: 'Height',
    religiousBeliefs: 'Religious Beliefs',
    work: 'Work',
    college: 'School',
    pronoun: 'Pronouns',
  };

const ProfileCompletionScreen = ({ navigation, route }: Props) => {
  const { field, pendingAction, visitedFields } = route.params ?? {};
  const { data: userData } = useUserDetailsQuery();
  const queryClient = useQueryClient();
  const { mutate: updateUser, isLoading } = useUserDetailsMutation();

  const [hasValue, setHasValue] = useState(false);
  const [pendingData, setPendingData] =
    useState<SaveUserProfileAPIInputData | null>(null);
  const [optimisticData, setOptimisticData] =
    useState<Partial<UserProfile> | null>(null);

  const scrollViewRef = useRef<ScrollView>(null);
  const onSearchFocus = useCallback(() => {
    scrollViewRef.current?.scrollTo({ y: 140, animated: true });
  }, []);

  const currentFieldIndex = PROFILE_COMPLETION_FIELDS.indexOf(field);
  const progress = userData?.profileCompletionPercentage ?? 0;

  const onTapClose = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const goToNextField = useCallback(() => {
    const updatedVisitedFields = [...(visitedFields ?? []), field];
    const nextFields = PROFILE_COMPLETION_FIELDS.slice(currentFieldIndex + 1);
    let nextEmptyField = nextFields.find((f) => !isFieldFilled(userData, f));

    if (!nextEmptyField) {
      const remainingFields = PROFILE_COMPLETION_FIELDS.slice(
        0,
        currentFieldIndex
      );
      nextEmptyField = remainingFields.find((f) => !isFieldFilled(userData, f));
    }

    if (nextEmptyField) {
      if (updatedVisitedFields.includes(nextEmptyField)) {
        if (navigation.canGoBack()) {
          navigation.goBack();
        }
      } else {
        navigation.replace('ProfileCompletion', {
          field: nextEmptyField,
          visitedFields: updatedVisitedFields,
        });
      }
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [currentFieldIndex, field, navigation, userData, visitedFields]);

  const onValueChange = useCallback(
    (
      hasVal: boolean,
      data?: SaveUserProfileAPIInputData,
      optData?: Partial<UserProfile>
    ) => {
      setHasValue(hasVal);
      setPendingData(data ?? null);
      setOptimisticData(optData ?? null);
    },
    []
  );

  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType: eventType,
        eventName: eventName,
        properties: {
          section: field,
          onboarding_mode: userData?.flowName,
          profile_completion_percentage: progress,
          ...(properties ?? {}),
        },
      });
    },
    [progress, userData?.flowName, field]
  );

  const screenOpenEventRef = useRef(false);
  useEffect(() => {
    if (!screenOpenEventRef.current) {
      screenOpenEventRef.current = true;
      logEvent(EventEnum.EditProfile, 'Screen Appeared');
    }
  }, [logEvent]);

  const { logSaveButton } = useFieldsAnalytics();
  const callSaveButtonAnalytics = useCallback(() => {
    const analyticsField = ANALYTICS_FIELD_MAP[field];
    if (analyticsField) {
      const value = pendingData ? Object.values(pendingData)[0] : '';
      const optionLabel = typeof value === 'string' ? value : '';
      logSaveButton(analyticsField, optionLabel);
    } else {
      if (field === 'moviesShows') {
        logEvent(EventEnum.EditProfile, 'bingelist : Save button');
      } else if (field === 'playlist') {
        logEvent(EventEnum.EditProfile, 'Playlist : Save button');
      } else {
        logEvent(EventEnum.EditProfile, 'Save button');
      }
    }
  }, [field, logSaveButton, pendingData, logEvent]);

  const onPressSave = useCallback(() => {
    callSaveButtonAnalytics();
    if (pendingData) {
      // Check if data is actually changed to avoid redundant API calls
      const isChanged = (
        Object.entries(pendingData) as [
          keyof SaveUserProfileAPIInputData,
          SaveUserProfileAPIInputData[keyof SaveUserProfileAPIInputData]
        ][]
      ).some(([key, value]) => {
        const currentVal = (userData as unknown as Record<string, unknown>)?.[
          key
        ];
        if (value === currentVal) {
          return false;
        }
        if (Array.isArray(value) && Array.isArray(currentVal)) {
          if (value.length !== currentVal.length) {
            return true;
          }
          if (typeof value[0] === 'string') {
            return (
              JSON.stringify([...value].sort()) !==
              JSON.stringify([...(currentVal as string[])].sort())
            );
          }
          return JSON.stringify(value) !== JSON.stringify(currentVal);
        }

        if (typeof value === 'object' && value !== null) {
          if (key === 'artists' && userData?.artists) {
            const pendingIds =
              (value as { externalIds: string[] }).externalIds ?? [];
            const currentIds = userData.artists.map((a) => a.externalId);
            return (
              JSON.stringify([...pendingIds].sort()) !==
              JSON.stringify([...currentIds].sort())
            );
          }
          if (key === 'watchlist' && userData?.watchlist) {
            const pendingEntities =
              (
                value as {
                  entities: { externalId: number; type: string }[];
                }
              ).entities ?? [];
            const currentEntities = userData.watchlist.map((w) => ({
              externalId: w.externalId,
              type: w.type,
            }));
            return (
              JSON.stringify(pendingEntities) !==
              JSON.stringify(currentEntities)
            );
          }
          return JSON.stringify(value) !== JSON.stringify(currentVal);
        }
        return value !== currentVal;
      });

      if (!isChanged) {
        goToNextField();
        return;
      }
      if (optimisticData) {
        queryClient.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (oldData: UserProfile | undefined) => {
            if (!oldData) return undefined;
            return {
              ...oldData,
              ...optimisticData,
            };
          }
        );
      }

      updateUser(pendingData, {
        onSuccess: () => {
          goToNextField();
        },
        onError: () => {
          Toast.show({
            text1: `Failed to save ${FIELD_TITLE_MAP[
              field
            ].toLowerCase()}. Please try again later.`,
            type: 'warningToast',
          });
        },
      });
    } else {
      goToNextField();
    }
  }, [
    callSaveButtonAnalytics,
    pendingData,
    optimisticData,
    queryClient,
    updateUser,
    goToNextField,
    field,
    userData,
  ]);

  const onPressSkip = useCallback(() => {
    logEvent(EventEnum.EditProfile, 'Skip Button');
    goToNextField();
  }, [goToNextField, logEvent]);

  const aiComplimentGuideSheetRef = useRef<BottomSheetRef>(null);

  return (
    <ScreenFrame screenName="ProfileCompletion">
      <View style={styles.wrapper}>
        <Header
          progress={progress}
          title={FIELD_TITLE_MAP[field]}
          onTapBack={onTapClose}
        />
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.bodyWrap}
        >
          <RenderedFieldList
            field={field}
            pendingAction={pendingAction}
            userData={userData}
            onSearchFocus={onSearchFocus}
            onValueChange={onValueChange}
          />
        </ScrollView>
        <Footer
          isLoading={isLoading}
          isSaveButtonDisabled={!hasValue}
          isShowSkipButton={!hasValue}
          saveButtonLabel={field === 'verification' ? 'Continue' : undefined}
          onPressSave={onPressSave}
          onPressSkip={onPressSkip}
        />
      </View>
      <BottomSheet ref={aiComplimentGuideSheetRef}>
        <View />
      </BottomSheet>
    </ScreenFrame>
  );
};

const RenderedFieldList = ({
  field,
  userData,
  onValueChange,
  onSearchFocus,
  pendingAction,
}: RenderedComponentProps) => {
  let componentToRender: ReactNode = null;

  switch (field) {
    case 'photos':
      componentToRender = (
        <PhotosField
          field={field}
          pendingAction={pendingAction}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'pronoun':
      componentToRender = (
        <PronounField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'work':
      componentToRender = (
        <WorkField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'college':
      componentToRender = (
        <CollegeField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'hometown':
      componentToRender = (
        <HometownField
          field={field}
          userData={userData}
          onSearchFocus={onSearchFocus}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'languages':
      componentToRender = (
        <LanguagesField
          field={field}
          userData={userData}
          onSearchFocus={onSearchFocus}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'religiousBeliefs':
      componentToRender = (
        <ReligiousBeliefsField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'height':
      componentToRender = (
        <HeightField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'drinking':
      componentToRender = (
        <DrinkingField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'smoking':
      componentToRender = (
        <SmokingField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'bio':
      componentToRender = (
        <BioField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'prompts':
      componentToRender = (
        <PromptsField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'interests':
      componentToRender = (
        <InterestsField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'moviesShows':
      componentToRender = (
        <MoviesShowsField
          field={field}
          userData={userData}
          onSearchFocus={onSearchFocus}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'playlist':
      componentToRender = (
        <PlaylistField
          field={field}
          userData={userData}
          onSearchFocus={onSearchFocus}
          onValueChange={onValueChange}
        />
      );
      break;
    case 'verification':
      componentToRender = (
        <VerificationField
          field={field}
          userData={userData}
          onValueChange={onValueChange}
        />
      );
      break;
    default:
      break;
  }

  return componentToRender;
};

const styles = StyleSheet.create({
  bodyWrap: {
    flex: 1,
  },
  wrapper: {
    flex: 1,
  },
});

export default ProfileCompletionScreen;
