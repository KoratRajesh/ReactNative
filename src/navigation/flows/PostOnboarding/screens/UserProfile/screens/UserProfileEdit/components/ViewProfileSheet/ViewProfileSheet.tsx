import { Artist, ProfileUgcMeme, WatchlistItem } from '@types';
import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import {
  BingeListField,
  DatingIntentionsField,
  EmptyAboutMe,
  LocationField,
  MoreSectionsField,
  MusicListField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
  UgcMemesField,
  InterestsListField,
} from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import {
  IconButton,
  PlusIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import { dimensions, gradients } from '@foundation';
import {
  useFetchMemesQuery,
  useFetchMyProfileMemeInsightsQuery,
  useUserDetailsQuery,
} from '@hooks';

import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import EmptyPromtField from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/EmptyPromt';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { getAge } from '@utils';
import styles from './styles';
import { JSX, useMemo } from 'react';
import { PersonalityInsightsField } from '../Fields';
import { BioWidget } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/CardContent/Components';

type WatchList = Pick<WatchlistItem, 'externalId' | 'name' | 'thumbnailUrl'>[];

const ViewProfileSheet = ({
  onAddInterest,
  onAddBingeList,
  onAddMusicList,
  onAddPhoto,
  onTapAddHometown,
  onAddPromt,
  onAddAboutMe,
}: Props) => {
  const { data: insightsCount = 0 } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights.length ?? 0,
  });
  const { data: memes } = useFetchMemesQuery({ publishSection: 1 });
  const { data } = useUserDetailsQuery();
  const ugcMemes = useMemo(() => {
    if (!memes) return [];
    return memes.pages.flatMap((page) => page.items as ProfileUgcMeme[]);
  }, [memes]);
  const totalMemes = useMemo(() => {
    if (!memes) return 0;
    return memes.pages[0].totalCount;
  }, [memes]);
  if (!data) {
    return <ScreenFrame />;
  }
  const profession = {
    Work: data.work,
    College: data.school,
    'Languages I know': data.languages?.join(', '),
    occupationalStatus: data.occupationalStatus,
  };
  const moreSections = {
    religiousBelief: data.religiousBelief,
    height: data.height,
    drinkingHabit: data.drinkingHabit,
    smokingHabit: data.smokingHabit,
  };
  const hasValueNotUndefined = (
    obj: Record<string, string | undefined>
  ): boolean => {
    return Object.values(obj).some(
      (value) =>
        value !== undefined && value !== null && value.trim().length > 0
    );
  };
  const userMedia = data.userMedia || [];

  const hasMoreSections = hasValueNotUndefined(moreSections);
  return (
    <ScreenFrame colors={gradients.tidalGreen} screenName="View Self Profile">
      <BottomSheetScrollView
        contentContainerStyle={styles.wrapper}
        showsVerticalScrollIndicator={false}
      >
        <Show when={data?.profileCompletionPercentage !== 100}>
          <View style={styles.headerInfoWrap}>
            <FastImage
              source={require('@images/Onboarding/show-icon.webp')}
              style={styles.eyeIconWrap}
            />
            <StyledText style={styles.infoText} variant="b2-m">
              Looks empty! That’s how your matches will see it. Complete your
              profile to stand out
            </StyledText>
          </View>
        </Show>
        <PaddedWrapper>
          <ProfilePicTile
            activityStatus={null}
            compliment={null}
            isSuperLiked={false}
            name={data.firstName ?? ''}
            showUGCBadge={false}
            variant={'green'}
            mediaDetails={{
              blurHash: '',
              url:
                data.userMedia.length > 0
                  ? data.userMedia[0]?.photoUrl || ''
                  : '',
              caption: data.userMedia[0]?.caption ?? '',
            }}
          >
            <BasicUserDetails
              age={getAge(new Date(data.dob)) ?? 0}
              gender={data.gender}
              isVerified={data.isProfileVerified}
              name={data.firstName}
              pronouns={data.pronouns}
              onClickVerifiedBadge={() => {
                //TODO handle click on badge
              }}
            />
          </ProfilePicTile>
        </PaddedWrapper>
        <BioWidget
          bioPromptResponses={data.userBio ? [data.userBio] : []}
          isPokeProfile={false}
          matchType={'pending'}
          source={'self'}
          variant={'green'}
        />
        <Show
          when={
            !!profession.Work ||
            !!profession.College ||
            !!profession['Languages I know']
          }
        >
          <PaddedWrapper>
            <ProfessionField profession={profession} variant={'green'} />
          </PaddedWrapper>
        </Show>
        <Show
          when={data.userMedia.length > 1}
          fallback={
            <PaddedWrapper>
              <View style={styles.photoDumpView}>
                <StyledText style={styles.photoDumpText} variant="h4">
                  My photo dump
                </StyledText>
                <Pressable onPress={onAddPhoto}>
                  <PhotoDumpEmptyCard onPress={onAddPhoto} />
                </Pressable>
              </View>
            </PaddedWrapper>
          }
        >
          <PaddedWrapper>
            <PhotoDumpField
              otherUserId={data.userId}
              ownerName={data.firstName}
              variant={'green'}
              data={userMedia
                .map((item) => ({
                  ...item,
                  contentBlurhash: '',
                }))
                .slice(1)}
            />
          </PaddedWrapper>
        </Show>
        <Show when={!!data.datingIntentions}>
          <View
            style={{
              paddingHorizontal: dimensions[5],
              paddingBottom: dimensions[3],
            }}
          >
            <DatingIntentionsField
              datingIntentions={data.datingIntentions}
              variant={'green'}
            />
          </View>
        </Show>
        <Show
          when={hasMoreSections}
          fallback={
            <PaddedWrapper>
              <EmptyAboutMe variant={'green'} onAddAboutMe={onAddAboutMe} />
            </PaddedWrapper>
          }
        >
          <PaddedWrapper>
            <MoreSectionsField moreSections={moreSections} variant={'green'} />
          </PaddedWrapper>
        </Show>
        {data.bioPromptResponses.length > 0 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={data.bioPromptResponses[0].response}
              index={0}
              prompt={data.bioPromptResponses[0].prompt}
              variant={'green'}
            />
          </PaddedWrapper>
        ) : (
          <PaddedWrapper>
            <EmptyPromtField variant={'green'} onAddPromt={onAddPromt} />
          </PaddedWrapper>
        )}
        <Show when={totalMemes > 0}>
          <PaddedWrapper>
            <UgcMemesField
              data={ugcMemes.slice(0, 4)}
              flow="self-profile"
              otherUserId={data.userId}
              ownerName={data.firstName}
              totalCount={totalMemes}
              variant={'green'}
            />
          </PaddedWrapper>
        </Show>
        <Show when={insightsCount > 0}>
          <PaddedWrapper>
            <PersonalityInsightsField isForViewMyProfile />
          </PaddedWrapper>
        </Show>
        <PaddedWrapper>
          <InterestsListField
            showEmptyState
            interests={data.interests ?? []}
            variant={'green'}
            onAddItem={onAddInterest}
          />
        </PaddedWrapper>
        <PaddedWrapper>
          <BingeListField
            data={data.watchlist as WatchList}
            ownerName={data.firstName}
            showEmptyState={data.watchlist?.length === 0}
            variant={'green'}
            onAddItem={onAddBingeList}
          />
        </PaddedWrapper>
        <PaddedWrapper>
          <MusicListField
            data={data.artists as Artist[]}
            ownerName={data.firstName}
            showEmptyState={data.artists?.length === 0}
            variant={'green'}
            onAddItem={onAddMusicList}
          />
        </PaddedWrapper>
        {data.bioPromptResponses.length > 1 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={data.bioPromptResponses[1].response}
              index={0}
              prompt={data.bioPromptResponses[1].prompt}
              variant={'green'}
            />
          </PaddedWrapper>
        ) : null}
        <PaddedWrapper>
          <LocationField
            hometown={data.hometown}
            location={`${data.city}, ${data.state}` as string}
            showEmptyHometown={(data.hometown?.length ?? 0) < 1}
            variant={'green'}
            onAddHometown={onTapAddHometown}
          />
        </PaddedWrapper>
      </BottomSheetScrollView>
    </ScreenFrame>
  );
};

export default ViewProfileSheet;

const PhotoDumpEmptyCard = ({ onPress }: { onPress: () => void }) => {
  return (
    <View style={styles.photoDumpEmptyCard}>
      <View style={styles.photoPlaceholderWrap}>
        <IconButton
          icon={<PlusIcon size={dimensions[4]} />}
          size="lg"
          onPress={onPress}
        />
        {/* <View style={styles.photoHint}>
          <StyledText style={styles.photoEmptyPlaceholder} variant="b2-m">
            e.g. Your favorite outfit
          </StyledText>
        </View> */}
      </View>
    </View>
  );
};

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return (
    <View
      style={{ paddingHorizontal: dimensions[5], paddingBottom: dimensions[9] }}
    >
      {children}
    </View>
  );
};
