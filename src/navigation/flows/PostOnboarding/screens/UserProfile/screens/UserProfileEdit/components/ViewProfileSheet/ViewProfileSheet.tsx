import { OutlinedText, ScreenFrame, Show } from '@components';
import styles from './styles';
import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import { useFetchMemesQuery, useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import {
  BingeListField,
  LocationField,
  MusicListField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
  MoreSectionsField,
  UgcMemesField,
} from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import { Artist, ProfileUgcMeme, WatchlistItem } from '@types';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import { useMemo } from 'react';

type WatchList = Pick<WatchlistItem, 'externalId' | 'name' | 'thumbnailUrl'>[];

const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};

const ViewProfileSheet = () => {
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
    datingIntentions: data.datingIntentions,
    religiousBelief: data.religiousBelief,
    height: data.height,
    drinkingHabit: data.drinkingHabit,
    smokingHabit: data.smokingHabit,
  };
  const hasValueNotUndefined = (
    obj: Record<string, string | undefined>
  ): boolean => Object.values(obj).some((value) => value != null);
  const userMedia = data.userMedia || [];

  const hasMoreSections = hasValueNotUndefined(moreSections);
  return (
    <ScreenFrame screenName="View Self Profile">
      <OutlinedText
        style={{ alignSelf: 'center', paddingBottom: 16 }}
        variant="h2-pro"
      >
        View Profile
      </OutlinedText>
      <BottomSheetScrollView
        contentContainerStyle={styles.wrapper}
        showsVerticalScrollIndicator={false}
      >
        <PaddedWrapper>
          <ProfilePicTile
            compliment={null}
            isSuperLiked={false}
            name={data.firstName ?? ''}
            showUGCBadge={false}
            variant={'blue'}
            mediaDetails={{
              blurHash: '',
              url: data.userMedia.length > 0 ? data.userMedia[0].photoUrl : '',
            }}
          >
            <BasicUserDetails
              age={getAge(new Date(data.dob)) ?? 0}
              isVerified={data.isProfileVerified}
              name={data.firstName}
              pronouns={data.pronouns}
              onClickVerifiedBadge={() => {
                //TODO handle click on badge
              }}
            />
          </ProfilePicTile>
        </PaddedWrapper>
        <Show
          when={
            !!profession.Work ||
            !!profession.College ||
            !!profession['Languages I know']
          }
        >
          <PaddedWrapper>
            <ProfessionField profession={profession} variant={'blue'} />
          </PaddedWrapper>
        </Show>
        <Show when={data.userMedia.length > 1}>
          <PaddedWrapper>
            <PhotoDumpField
              otherUserId={data.userId}
              ownerName={data.firstName}
              variant={'blue'}
              data={userMedia
                .map((item) => ({
                  ...item,
                  contentBlurhash: '',
                }))
                .slice(1)}
            />
          </PaddedWrapper>
        </Show>
        <Show when={hasMoreSections}>
          <PaddedWrapper>
            <MoreSectionsField moreSections={moreSections} variant={'blue'} />
          </PaddedWrapper>
        </Show>

        {data.bioPromptResponses.length > 0 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={data.bioPromptResponses[0].response}
              index={0}
              prompt={data.bioPromptResponses[0].prompt}
              variant={'blue'}
            />
          </PaddedWrapper>
        ) : null}

        <Show when={totalMemes > 0}>
          <PaddedWrapper>
            <UgcMemesField
              data={ugcMemes.slice(0, 4)}
              flow="self-profile"
              otherUserId={data.userId}
              ownerName={data.firstName}
              totalCount={totalMemes}
              variant={'blue'}
            />
          </PaddedWrapper>
        </Show>

        <Show when={getHasData(data.watchlist)}>
          <PaddedWrapper>
            <BingeListField
              data={data.watchlist as WatchList}
              ownerName={data.firstName}
              variant={'blue'}
            />
          </PaddedWrapper>
        </Show>

        <Show when={getHasData(data.artists)}>
          <PaddedWrapper>
            <MusicListField
              data={data.artists as Artist[]}
              ownerName={data.firstName}
              variant={'blue'}
            />
          </PaddedWrapper>
        </Show>
        {data.bioPromptResponses.length > 1 ? (
          <PaddedWrapper>
            <PromptAnswerField
              answer={data.bioPromptResponses[1].response}
              index={0}
              prompt={data.bioPromptResponses[1].prompt}
              variant={'blue'}
            />
          </PaddedWrapper>
        ) : null}
        <PaddedWrapper>
          <LocationField
            hometown={data.hometown}
            location={`${data.city}, ${data.state}` as string}
            variant={'blue'}
          />
        </PaddedWrapper>
      </BottomSheetScrollView>
    </ScreenFrame>
  );
};

export default ViewProfileSheet;

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};
