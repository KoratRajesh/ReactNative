import { Fragment, forwardRef, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Divider, InfoIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import Tile from '../Tile';

import styles from './styles';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { Props } from './types';

const MemePrivacySheet = forwardRef<View, Props>(
  ({ privacySettings, onChange, scope, toggleEnabled }, ref) => {
    const { data: ugcPublishSectionSettings } = useFetchInitData({
      select: (data) => data.allUgcRelatedConfigs.ugcPublishSectionSettings,
    });
    const { data: userAppConfig } = useFetchInitData({
      select: (data) => data.userAppConfig,
    });
    const { mutate: initMutate } = useInitDataMutation();

    const optionsToRender = useMemo(() => {
      if (!ugcPublishSectionSettings) return [];
      return ugcPublishSectionSettings[scope]['publishSections'];
    }, [scope, ugcPublishSectionSettings]);

    const renderTiles = optionsToRender.map((tag, index) => {
      const isSelected = privacySettings.has(tag.id);

      return (
        <Fragment key={tag.id}>
          <Tile
            description={tag.description}
            isEnabled={isSelected ?? false}
            title={tag.title}
            toggleEnabled={toggleEnabled}
            icon={
              <FastImage
                source={{ uri: tag.iconUrl }}
                style={styles.bottomSheetTileIcon}
              />
            }
            onChange={async () => onChange(tag.id)}
          />
          <Show when={index !== optionsToRender.length - 1}>
            <Divider color={colors.dividerBlue} />
          </Show>
        </Fragment>
      );
    });

    useEffect(() => {
      if (userAppConfig && !userAppConfig.ugcPrivateSheetTextAppeared) {
        initMutate({ ugcPrivateSheetTextAppeared: true });
      }
    }, [initMutate, userAppConfig]);

    return (
      <View ref={ref} style={styles.bottomSheetWrapper}>
        <FastImage
          source={require('@images/UGCFlow/privacy-eye.webp')}
          style={styles.bottomSheetPrivacyLogo}
        />
        <View style={styles.bottomSheetTextWrapper}>
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            {ugcPublishSectionSettings
              ? ugcPublishSectionSettings[scope]['header']
              : ''}
          </StyledText>
          <StyledText
            style={{ textAlign: 'center', color: colors.onyxBlue }}
            variant="b1-m"
          >
            {ugcPublishSectionSettings
              ? ugcPublishSectionSettings[scope]['title']
              : ''}
          </StyledText>
        </View>
        <View style={styles.switchWrapper}>{renderTiles}</View>
        <Show when={scope === 'global'}>
          <View style={styles.bottomSheetTipWrapper}>
            <InfoIcon color={colors.shadyGreen} size={dimensions[4]} />
            <StyledText style={{ color: colors.shadyGreen }} variant="b2-m">
              {userAppConfig && !userAppConfig.ugcPrivateSheetTextAppeared
                ? `You can change these settings later`
                : `Changes to privacy settings will only affect future uploads`}
            </StyledText>
          </View>
        </Show>
      </View>
    );
  }
);

export default MemePrivacySheet;
