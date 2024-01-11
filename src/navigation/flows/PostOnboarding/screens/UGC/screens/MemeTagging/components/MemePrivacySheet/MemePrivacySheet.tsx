import { Fragment, useCallback } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Divider, InfoIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import Tile from '../Tile';

import styles from './styles';
import type { Props } from './types';

const tags = [
  {
    id: 1,
    title: 'Show on my profile',
    description: 'Show off your sense of humor to your matches',
    icon: require('@images/common/pronouns.webp'),
  },
  {
    id: 2,
    title: 'Post anonymously to Schmooze memeverse',
    description: 'and help others match based on your memes',
    icon: require('@images/UGCFlow/globe.webp'),
  },
];

const MemePrivacySheet = ({ privacySettings, setPrivacySettings }: Props) => {
  const onChange = useCallback(
    (id: number) => {
      const newPrivacySettings = new Set(privacySettings);
      if (newPrivacySettings.has(id)) {
        newPrivacySettings.delete(id);
      } else {
        newPrivacySettings.add(id);
      }
      setPrivacySettings(newPrivacySettings);
    },
    [privacySettings, setPrivacySettings]
  );
  const renderTiles = tags.map((tag, index) => {
    const isSelected = privacySettings.has(tag.id);
    return (
      <Fragment key={tag.id}>
        <Tile
          description={tag.description}
          isEnabled={isSelected ?? false}
          title={tag.title}
          icon={
            <FastImage source={tag.icon} style={styles.bottomSheetTileIcon} />
          }
          onChange={async () => onChange(tag.id)}
        />
        <Show when={index !== tags.length - 1}>
          <Divider color={colors.dividerBlue} />
        </Show>
      </Fragment>
    );
  });

  return (
    <View style={styles.bottomSheetWrapper}>
      <FastImage
        source={require('@images/UGCFlow/privacy-eye.webp')}
        style={styles.bottomSheetPrivacyLogo}
      />
      <View style={styles.bottomSheetTextWrapper}>
        <StyledText style={{ textAlign: 'center' }} variant="h3">
          Who can see what you upload?
        </StyledText>
        <StyledText
          style={{ textAlign: 'center', color: colors.onyxBlue }}
          variant="b1-m"
        >
          Set your global meme visibility preferences here. You can edit these
          settings for each meme individually as well.
        </StyledText>
      </View>
      <View style={styles.switchWrapper}>{renderTiles}</View>
      <View style={styles.bottomSheetTipWrapper}>
        <InfoIcon color={colors.shadyGreen} size={dimensions[4]} />
        <StyledText style={{ color: colors.shadyGreen }} variant="b2-m">
          You can change these settings later
        </StyledText>
      </View>
    </View>
  );
};

export default MemePrivacySheet;
