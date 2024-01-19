import { Fragment, useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Divider, InfoIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import Tile from '../Tile';

import styles from './styles';
import { useFetchUgcProfile } from '@hooks';
import { Props } from './types';

const MemePrivacySheet = ({ privacySettings, onChange }: Props) => {
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const seeds = useMemo(() => {
    if (!ugcUser) return [];
    return ugcUser.publishSourcesCard.publishSourcesPref;
  }, [ugcUser]);

  const renderTiles = seeds.map((tag, index) => {
    const isSelected = privacySettings.has(tag.id);

    return (
      <Fragment key={tag.id}>
        <Tile
          description={tag.description}
          isEnabled={isSelected ?? false}
          title={tag.title}
          icon={
            <FastImage
              source={{ uri: tag.iconUrl }}
              style={styles.bottomSheetTileIcon}
            />
          }
          onChange={async () => onChange(tag.id)}
        />
        <Show when={index !== seeds.length - 1}>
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
          {ugcUser?.publishSourcesCard.header ?? ''}
        </StyledText>
        <StyledText
          style={{ textAlign: 'center', color: colors.onyxBlue }}
          variant="b1-m"
        >
          {ugcUser?.publishSourcesCard.title ?? ''}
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
