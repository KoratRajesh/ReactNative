import { StyleSheet, View } from 'react-native';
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
import { ReactNode, useCallback, useRef, useState } from 'react';
import { ProfileCompletionFieldType } from '../../types';
import { ScrollView } from 'react-native-gesture-handler';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { UserProfile } from '@types';
import type { SaveUserProfileAPIInputData } from '@api/v2/users/profiles/types';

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

const PROFILE_COMPLETION_FIELDS: ProfileCompletionFieldType[] = [
  'photos',
  'pronoun',
  'work',
  'college',
  'hometown',
  'languages',
  'religiousBeliefs',
  'height',
  'drinking',
  'smoking',
  'interests',
  'moviesShows',
  'playlist',
  'bio',
  'prompts',
  'verification',
];

const isFieldFilled = (
  userData: UserProfile | undefined,
  field: ProfileCompletionFieldType
) => {
  if (!userData) return false;
  switch (field) {
    case 'photos':
      return (userData.userMedia?.length ?? 0) > 5;
    case 'pronoun':
      return (userData.pronouns?.length ?? 0) > 0;
    case 'work':
      return !!userData.work;
    case 'college':
      return !!userData.school;
    case 'hometown':
      return !!userData.hometown;
    case 'languages':
      return (userData.languages?.length ?? 0) > 0;
    case 'religiousBeliefs':
      return !!userData.religiousBelief;
    case 'height':
      return !!userData.height;
    case 'drinking':
      return !!userData.drinkingHabit;
    case 'smoking':
      return !!userData.smokingHabit;
    case 'interests':
      return (userData.interests?.length ?? 0) > 5;
    case 'moviesShows':
      return (userData.watchlist?.length ?? 0) > 3;
    case 'playlist':
      return (userData.artists?.length ?? 0) > 3;
    case 'bio':
      return !!userData.bio;
    case 'prompts':
      return (userData.bioPromptResponses?.length ?? 0) > 1;
    case 'verification':
      return userData.verificationState === 'VERIFIED';
    default:
      return false;
  }
};

const ProfileCompletionScreen = ({ navigation, route }: Props) => {
  const { field } = route.params;
  const { data: userData } = useUserDetailsQuery();
  const { mutate: updateUser, isLoading } = useUserDetailsMutation();

  const [hasValue, setHasValue] = useState(false);
  const [pendingData, setPendingData] =
    useState<SaveUserProfileAPIInputData | null>(null);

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
      navigation.replace('ProfileCompletion', { field: nextEmptyField });
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [currentFieldIndex, navigation, userData]);

  const onValueChange = useCallback(
    (hasVal: boolean, data?: SaveUserProfileAPIInputData) => {
      setHasValue(hasVal);
      setPendingData(data ?? null);
    },
    []
  );

  const onPressSave = useCallback(() => {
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
      console.log('items', pendingData);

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
  }, [pendingData, updateUser, goToNextField, field, userData]);

  const onPressSkip = useCallback(() => {
    goToNextField();
  }, [goToNextField]);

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
}: RenderedComponentProps) => {
  let componentToRender: ReactNode = null;

  switch (field) {
    case 'photos':
      componentToRender = (
        <PhotosField
          field={field}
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
