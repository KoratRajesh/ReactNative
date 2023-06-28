import { View } from 'react-native';

import {
  BingeListField,
  LocationField,
  MemesField,
  MusicListField,
  PhotoDumpField,
  ProfessionField,
  PromptAnswerField,
} from '../Fields';
import ProfilePicTile from '../../../ProfilePicTile';
import BasicUserDetails from '../../../BasicUserDetails';
import { Show } from '@components';

import { useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';

import styles from './styles';

import type { Props } from './types';

const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};

const CardContent = ({ data }: Props) => {
  const { data: selfPhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0],
    notifyOnChangeProps: ['data'],
  });

  const profession = { Work: data.work, College: data.school };
  console.log(selfPhoto);

  return (
    <View style={styles.wrapper}>
      <ProfilePicTile url={data.profilePhotoUrl}>
        <BasicUserDetails
          age={getAge(data.dob)}
          name={data.firstName}
          pronouns={data.pronouns}
        />
      </ProfilePicTile>

      {/* TODO: Add "X factor card" card */}
      <Show when={!!profession.Work || !!profession.College}>
        <ProfessionField profession={profession} />
      </Show>

      {/* Profession Section  */}

      {/* Photo Dump */}
      <Show when={getHasData(data.gallery)}>
        <PhotoDumpField data={data.gallery!} ownerName={data.firstName} />
      </Show>

      {/* Bio & Prompt */}
      <Show when={getHasData(data.bio) && getHasData(data.prompt)}>
        <PromptAnswerField answer={data.bio!} prompt={data.prompt!} />
      </Show>

      {/* Memes */}
      <Show when={getHasData(data.memes)}>
        <MemesField data={data.memes!} ownerName={data.firstName} />
      </Show>

      {/* Watchlist */}
      <Show when={getHasData(data.watchlist)}>
        <BingeListField data={data.watchlist!} ownerName={data.firstName} />
      </Show>

      {/* Music List */}
      <Show when={getHasData(data.artists)}>
        <MusicListField data={data.artists!} ownerName={data.firstName} />
      </Show>

      {/* Location */}
      <LocationField location={data.location!} />
    </View>
  );
};

export default CardContent;
