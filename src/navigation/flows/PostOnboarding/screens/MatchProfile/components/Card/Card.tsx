import { Image, View } from 'react-native';
import Animated from 'react-native-reanimated';

import {
  BingeListField,
  MemesField,
  MusicListField,
  PhotoDumpField,
  PromptAnswerField,
} from '../Fields';
import {
  ForwardIcon,
  LocationIcon,
  ScrollIndicator,
  Show,
  TextButton,
} from '@components';
import {
  BasicUserDetails,
  HumorMatchLabel,
  ProfileLabelValueField,
  ProfilePicTile,
} from '../../../../components';

import { useOtherUserDetailsQuery, useScrollPercent } from '@hooks';

import { getAge } from '@utils';
import { getHasData } from '../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { CardWithDataProps, Props } from './types';

const Card = ({ userId }: CardWithDataProps) => {
  const { data } = useOtherUserDetailsQuery({ userId });

  // TODO: Handle loading mechanism (spinner, shimmer, etc)
  return (
    <Show when={!!data}>
      <CardContent userData={data!} />
    </Show>
  );
};

const CardContent = ({ userData }: Props) => {
  const { scrollPercent, updateScrollPercent } = useScrollPercent();

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.card}
        onScroll={updateScrollPercent}
      >
        <ProfilePicTile url={userData.userMedia[0].photoUrl}>
          <BasicUserDetails
            age={getAge(userData.dob)}
            name={userData.firstName}
            pronouns={userData.pronouns}
          >
            <HumorMatchLabel matchPercent={81.2} />
          </BasicUserDetails>
        </ProfilePicTile>

        <View style={styles.detailsWrapper}>
          {/* Work */}
          <Show when={!!userData.work}>
            <ProfileLabelValueField
              title={userData.work!}
              icon={
                <Image
                  source={require('@images/common/briefcase.webp')}
                  style={styles.fieldIcon}
                />
              }
            />
          </Show>

          {/* Gallery */}
          <Show when={getHasData(userData.gallery)}>
            <PhotoDumpField data={userData.gallery!} />
          </Show>

          {/* Prompt-Answer */}
          <Show when={getHasData(userData.bio) && getHasData(userData.prompt)}>
            <PromptAnswerField
              answer={userData.bio!}
              prompt={userData.prompt!}
            />
          </Show>

          {/* Memes */}
          <Show when={getHasData(userData.memes)}>
            <MemesField data={userData.memes!} />
          </Show>

          {/* Watchlist / TV Shows / Movies */}
          <Show when={getHasData(userData.watchlist)}>
            <BingeListField data={userData.watchlist!} />
          </Show>

          {/* Artists / Music List */}
          <Show when={getHasData(userData.artists)}>
            <MusicListField data={userData.artists!} />
          </Show>

          {/* School */}
          <Show when={getHasData(userData.school)}>
            {/* TODO: Add degree. */}
            <ProfileLabelValueField
              title={userData.school!}
              icon={
                <Image
                  source={require('@images/common/school.webp')}
                  style={styles.fieldIcon}
                />
              }
            />
          </Show>

          {/* Location */}
          <Show when={getHasData(userData.location)}>
            <ProfileLabelValueField
              icon={<LocationIcon color={colors.trexPurple} />}
              title={userData.location!}
            />
          </Show>
        </View>

        <View style={styles.footer}>
          <View>
            {/* TODO: Attach press handler. */}
            <TextButton
              colorScheme="red"
              icon={<ForwardIcon size={dimensions[3]} />}
              label="Hide & report profile"
            />
          </View>
        </View>
      </Animated.ScrollView>

      <View style={styles.indicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;
