import { useRef } from 'react';
import { Image, View } from 'react-native';

import {
  BingeListField,
  MemesField,
  MusicListField,
  PhotoDumpField,
  PromptAnswerField,
} from '../Fields';
import ProfilePicTile from '../../../ProfilePicTile';
import BasicUserDetails from '../../../BasicUserDetails';
import HumorMatchLabel from '../../../HumorMatchLabel';
import ProfileLabelValueField from '../../../ProfileLabelValueField';
import HumorMatchCard from '../../../HumorMatchCard';
import HumorMatchInfoSheet from '../../../HumorMatchInfoSheet';
import { BottomSheetRef, LocationIcon, Show } from '@components';

import { useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const getHasData = (field?: string | Array<unknown>) => {
  return !!field && field.length > 0;
};

const CardContent = ({ data }: Props) => {
  const { data: selfPhotoUrl = '' } = useUserDetailsQuery({
    select: (data) => data.profilePhotoUrl,
    notifyOnChangeProps: ['data'],
  });

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openSheet = () => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.present();
    }
  };

  return (
    <View>
      <View>
        <ProfilePicTile url={data.profilePhotoUrl}>
          <BasicUserDetails
            age={getAge(data.dob)}
            name={data.firstName}
            pronouns={data.pronouns}
          >
            <HumorMatchLabel matchPercent={data.humorMatchPercent} />
          </BasicUserDetails>
        </ProfilePicTile>
      </View>

      <View style={styles.fieldsWrapper}>
        {/* Work */}
        <Show when={!!data.work}>
          <ProfileLabelValueField
            title={data.work!}
            icon={
              <Image
                source={require('@images/common/briefcase.webp')}
                style={styles.fieldIcon}
              />
            }
          />
        </Show>

        {/* TODO: Add "match note" card */}

        {/* Humor Match */}
        <HumorMatchCard
          matchPicUrl={data.profilePhotoUrl}
          matchReasons={data.matchReasons}
          percent={data.humorMatchPercent}
          seedList={data.memeSeeds}
          selfPicUrl={selfPhotoUrl}
          onInfoIconPress={openSheet}
        />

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

        {/* School */}
        <Show when={getHasData(data.school)}>
          {/* TODO: Add degree. */}
          <ProfileLabelValueField
            title={data.school!}
            icon={
              <Image
                source={require('@images/common/school.webp')}
                style={styles.fieldIcon}
              />
            }
          />
        </Show>

        {/* Location */}
        <Show when={getHasData(data.location)}>
          <ProfileLabelValueField
            title={data.location!}
            icon={
              <LocationIcon
                color={colors.trexPurple}
                fillColor={colors.periwinklePurple}
              />
            }
          />
        </Show>

        {/* Humor Match Info Sheet */}
        <HumorMatchInfoSheet ref={bottomSheetRef} />
      </View>
    </View>
  );
};

export default CardContent;
