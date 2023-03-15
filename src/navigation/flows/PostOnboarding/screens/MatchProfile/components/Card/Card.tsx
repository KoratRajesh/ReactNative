import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  View,
} from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import BasicDetails from '../BasicDetails';
import {
  BingeListField,
  LabelValueField,
  MemesField,
  MusicListField,
  PhotoDumpField,
  PromptAnswerField,
} from '../Fields';
import HumorMatchLabel from '../HumorMatchLabel';
import ProfilePicCard from '../ProfilePicCard';
import {
  ForwardIcon,
  LocationIcon,
  ScrollIndicator,
  Show,
  TextButton,
} from '@components';

import { useOtherUserDetailsQuery } from '@hooks';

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
  const scrollPercent = useSharedValue(0);
  const updatePercent = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollPercent.value =
      (nativeEvent.contentOffset.y * 100) /
      (nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height);
  };

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.card}
        onScroll={updatePercent}
      >
        <ProfilePicCard url={userData.profilePhotoUrl}>
          <BasicDetails
            age={getAge(userData.dob)}
            name={userData.firstName}
            pronouns={userData.pronouns}
          >
            <HumorMatchLabel matchPercent={81.2} />
          </BasicDetails>
        </ProfilePicCard>

        <View style={styles.detailsWrapper}>
          {/* Work */}
          <Show when={!!userData.work}>
            <LabelValueField
              label="Works at"
              value={userData.work!}
              icon={
                <Image
                  source={require('@images/match-profile-screen/briefcase.webp')}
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
            <LabelValueField
              label="School"
              value={userData.school!}
              icon={
                <Image
                  source={require('@images/match-profile-screen/school.webp')}
                  style={styles.fieldIcon}
                />
              }
            />
          </Show>

          {/* Location */}
          <Show when={getHasData(userData.location)}>
            <LabelValueField
              icon={<LocationIcon color={colors.trexPurple} />}
              label={`${userData.firstName}'s Location`}
              value={userData.location!}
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
