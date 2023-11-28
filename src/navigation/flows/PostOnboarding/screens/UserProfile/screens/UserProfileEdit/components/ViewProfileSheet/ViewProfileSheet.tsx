import { OutlinedText, ScreenFrame, Show } from '@components';
import styles from './styles';
import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import { useUserDetailsQuery } from '@hooks';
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
} from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields';
import { Artist, WatchlistItem } from '@types';

type WatchList = Pick<WatchlistItem, 'externalId' | 'name' | 'thumbnailUrl'>[];

const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};

const ViewProfileSheet = () => {
  const { data } = useUserDetailsQuery();
  if (!data) {
    return <ScreenFrame />;
  }
  const profession = {
    Work: data.work,
    College: data.school,
    Languages: data.languages?.join(', '),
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
  ): boolean => {
    return Object.values(obj).some((value) => value !== undefined);
  };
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
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          showUGCBadge={false}
          url={data.userMedia.length > 0 ? data.userMedia[0].photoUrl : ''}
          variant={'blue'}
        >
          <BasicUserDetails
            age={getAge(new Date(data.dob))}
            isVerified={data.isProfileVerified}
            name={data.firstName}
            pronouns={data.pronouns}
            onClickVerifiedBadge={() => {
              //TODO handle click on badge
            }}
          />
        </ProfilePicTile>
        <Show
          when={
            !!profession.Work || !!profession.College || !profession.Languages
          }
        >
          <ProfessionField profession={profession} variant={'blue'} />
        </Show>
        <Show when={data.userMedia.length > 1}>
          <PhotoDumpField
            data={data.userMedia.slice(1)}
            otherUserId={data.userId}
            ownerName={data.firstName}
            variant={'blue'}
          />
        </Show>
        <Show when={hasMoreSections}>
          <MoreSectionsField moreSections={moreSections} variant={'blue'} />
        </Show>

        <Show when={data.bioPromptResponses.length > 0}>
          <PromptAnswerField
            answer={data.bioPromptResponses[0].response}
            prompt={data.bioPromptResponses[0].prompt}
            variant={'blue'}
          />
        </Show>

        <Show when={getHasData(data.watchlist)}>
          <BingeListField
            data={data.watchlist as WatchList}
            ownerName={data.firstName}
            variant={'blue'}
          />
        </Show>

        <Show when={getHasData(data.artists)}>
          <MusicListField
            data={data.artists as Artist[]}
            ownerName={data.firstName}
            variant={'blue'}
          />
        </Show>

        <Show when={data.bioPromptResponses.length > 1}>
          <PromptAnswerField
            answer={data.bioPromptResponses[1].response}
            prompt={data.bioPromptResponses[1].prompt}
            variant={'blue'}
          />
        </Show>
        <LocationField
          hometown={data.hometown}
          location={`${data.city}, ${data.state}` as string}
          variant={'blue'}
        />
      </BottomSheetScrollView>
    </ScreenFrame>
  );
};

export default ViewProfileSheet;
