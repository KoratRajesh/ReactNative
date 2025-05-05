import { forwardRef, useCallback, useEffect } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Divider, HighlightedText, StyledText, Switch } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { OptionWithSwitchProps, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const MemePrivacySettingSheet = forwardRef<View, Props>(
  ({ privacySettings, onChange, scope, id }, ref) => {
    // const { data: ugcPublishSectionSettings } = useFetchInitData({
    //   select: (data) => data.allUgcRelatedConfigs.ugcPublishSectionSettings,
    // });
    // const { data: userAppConfig } = useFetchInitData({
    //   select: (data) => data.userAppConfig,
    // });
    const onPressTag = useCallback(
      (tagId: number) => {
        onChange(tagId);
        AnalyticsManager.logEvent({
          eventName: tagId === 1 ? 'Show on Profile' : 'Post to memeverse',
          eventType: EventEnum.UGCPrivacySheet,
          properties: {
            scope,
            memeId: id,
          },
        });
      },
      [id, onChange, scope]
    );

    // const optionsToRender = useMemo(() => {
    //   if (!ugcPublishSectionSettings) return [];
    //   return ugcPublishSectionSettings[scope]['publishSections'];
    // }, [scope, ugcPublishSectionSettings]);

    // const renderTiles = optionsToRender.map((tag, index) => {
    //   const isSelected = privacySettings.has(tag.id);

    //   return (
    //     <Fragment key={tag.id}>
    //       <Tile
    //         description={tag.description}
    //         isEnabled={isSelected ?? false}
    //         title={tag.title}
    //         toggleEnabled={toggleEnabled}
    //         icon={
    //           <FastImage
    //             source={{ uri: tag.iconUrl }}
    //             style={styles.bottomSheetTileIcon}
    //           />
    //         }
    //         onChange={async () => onPressTag(tag.id)}
    //       />
    //       <Show when={index !== optionsToRender.length - 1}>
    //         <Divider color={colors.divider.dividerWhiteDiv} />
    //       </Show>
    //     </Fragment>
    //   );
    // });

    useEffect(() => {
      AnalyticsManager.logEvent({
        eventName: 'Appeared',
        eventType: EventEnum.UGCPrivacySheet,
        properties: {
          scope,
        },
      });
    }, [scope]);

    return (
      <View ref={ref} style={styles.bottomSheetWrapper}>
        <FastImage
          source={require('@images/UGCFlow/privacy-eye.webp')}
          style={styles.bottomSheetPrivacyLogo}
        />
        <View style={styles.bottomSheetTextWrapper}>
          <StyledText style={styles.titleText} variant="h3">
            Who can see what you upload?
          </StyledText>
          <StyledText style={styles.subTitleText} variant="b1-m">
            Set your global meme visibility preferences here. You can edit these
            settings for each meme too.
          </StyledText>
        </View>
        <View style={styles.switchWrapper}>
          <OptionWithSwitch
            description="Show off your sense of humor to your matches"
            highlightedWords={['my profile']}
            isEnabled={privacySettings.has(1)}
            title="Show on my profile"
            icon={
              <FastImage
                source={require('@assets/images/common/memes.webp')}
                style={styles.bottomSheetTileIcon}
              />
            }
            onChange={async () => onPressTag(1)}
          />
          <Divider color={colors.divider.dividerWhiteDiv} />
          <OptionWithSwitch
            description="and help others match based on your memes"
            highlightedWords={['Schmooze memeverse']}
            isEnabled={privacySettings.has(2)}
            title="Post anonymously to Schmooze memeverse"
            icon={
              <FastImage
                source={require('@assets/images/common/memes.webp')}
                style={styles.bottomSheetTileIcon}
              />
            }
            onChange={async () => onPressTag(2)}
          />
        </View>
        {/* <View style={styles.switchWrapper}>{renderTiles}</View> */}
        {/* <Show when={scope === 'global'}>
          <View style={styles.bottomSheetTipWrapper}>
            <View style={{ transform: [{ scaleY: -1 }] }}>
              <InfoIcon
                color={colors.greenShades.gShadesGreen_3}
                size={dimensions[4]}
              />
            </View>
            <StyledText style={styles.tooltipText} variant="b2-m">
              {userAppConfig && !userAppConfig.ugcPrivateSheetTextAppeared
                ? `You can change these settings later`
                : `Changes to privacy settings will only affect future uploads`}
            </StyledText>
          </View>
        </Show> */}
      </View>
    );
  }
);

export default MemePrivacySettingSheet;

const OptionWithSwitch = ({
  title,
  description,
  icon,
  highlightedWords,
  isEnabled,
  onChange,
}: OptionWithSwitchProps) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.iconWrapper}>{icon}</View>
      <View style={styles.contentWrapper}>
        <HighlightedText
          color={colors.primary.blueShadesBlue_4}
          colorVariant="h4"
          coloredWords={highlightedWords}
          normalColor={colors.common.black}
          text={title}
          variant="h4"
        />
        <StyledText style={styles.description} variant="b2-m">
          {description}
        </StyledText>
      </View>
      <Switch
        isSelected={isEnabled}
        variant="experimental"
        onChange={onChange}
      />
    </View>
  );
};
