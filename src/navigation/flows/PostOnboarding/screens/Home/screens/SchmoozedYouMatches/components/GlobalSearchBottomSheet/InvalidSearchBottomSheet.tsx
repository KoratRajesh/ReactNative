import { Pressable, View } from 'react-native';

import {
  BottomSheetMeta,
  BottomSheetMetaType,
  CtaType,
} from '@api/v3/matches/types';
import { BellIcon, PrimaryButton, StyledText, TickIcon } from '@components';
import Arrow from '@components/oasis/Icon/Arrow';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { MatchLocationCard } from '@navigation/flows/PostOnboarding/screens/Preferences/components/Settings/components';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';

export const InvalidSearchBottomSheet = ({
  bottomSheetMeta,
  onClose,
  onNotifyMeClicked,
  SendEventForInvalidBottomSheetEvents,
}: {
  bottomSheetMeta?: BottomSheetMeta;
  onClose?: () => void;
  onNotifyMeClicked: () => void;
  SendEventForInvalidBottomSheetEvents: () => void;
}) => {
  const navigation = useNavigation();
  const onPressMatchLocation = useCallback(() => {
    SendEventForInvalidBottomSheetEvents();
    onClose?.();
    navigation.navigate('MatchLocation', {
      source: 'AI Search',
    });
  }, [SendEventForInvalidBottomSheetEvents, navigation, onClose]);

  const renderCta = useCallback(
    (cta?: { type: CtaType }) => {
      if (!cta) {
        return null;
      }
      switch (cta.type) {
        case CtaType.UPDATE_MATCH_PREFERENCE:
          return (
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'center',
              }}
              onPress={() => {
                onClose?.();
                SendEventForInvalidBottomSheetEvents();
                navigation.navigate('Preferences', {
                  preference: PreferenceTypes.MATCH_PREFERENCE,
                });
              }}
            >
              <StyledText
                style={{ textAlign: 'center', color: colors.primary.yaleBlue }}
                variant="h4"
              >
                {'Update match preference'}
              </StyledText>
              <Arrow color={colors.primary.yaleBlue} />
            </Pressable>
          );
        case CtaType.TRAVEL_PASS_PURCHASE_NUDGE:
          return (
            <MatchLocationCard
              style={{
                backgroundColor: colors.primary.blueShadesBlue_10,
              }}
              onPress={onPressMatchLocation}
            />
          );
        case CtaType.TRAVEL_PASS_UPDATE_MATCH_LOCATION:
          return (
            <MatchLocationCard
              hideNudge
              style={{
                backgroundColor: colors.primary.blueShadesBlue_10,
                borderWidth: 1,
                borderColor: colors.divider.dividerWhiteDiv,
              }}
              onPress={onPressMatchLocation}
            />
          );
        default:
          return null;
      }
    },
    [
      SendEventForInvalidBottomSheetEvents,
      navigation,
      onClose,
      onPressMatchLocation,
    ]
  );
  const [isNotifyMeCtaDisabled, setIsNotifyMeCtaDisabled] = useState(false);
  useEffect(() => {
    if (!bottomSheetMeta?.notifyMeBoxMeta?.ctaEnabled) {
      setIsNotifyMeCtaDisabled(true);
    }
  }, [bottomSheetMeta?.notifyMeBoxMeta?.ctaEnabled]);
  return (
    <View
      style={{
        gap: dimensions[3],
        alignContent: 'center',
        justifyContent: 'center',
        padding: 12,
        paddingHorizontal: dimensions[5],
        paddingTop: 0,
      }}
    >
      <FastImage
        source={
          bottomSheetMeta?.type === BottomSheetMetaType.NO_RESULTS_FOUND
            ? require('@images/schmoozed-you-matches-screen/no-results.png')
            : require('@images/profile-verification-screen/warning.webp')
        }
        style={{
          height: dimensions[10],
          width: dimensions[10],
          alignSelf: 'center',
        }}
      />
      {!!bottomSheetMeta?.title && (
        <StyledText
          variant="h3"
          style={{
            textAlign: 'center',
          }}
        >
          {bottomSheetMeta.title}
          {bottomSheetMeta?.type === BottomSheetMetaType.NO_RESULTS_FOUND && (
            <StyledText style={{ color: colors.typography.onyx }} variant="h3">
              {' '}
              results not found
            </StyledText>
          )}
        </StyledText>
      )}
      {!!bottomSheetMeta?.body && (
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
            color: colors.typography.onyx,
          }}
        >
          {bottomSheetMeta.body}
        </StyledText>
      )}

      {!!bottomSheetMeta?.notifyMeBoxMeta?.show && (
        <View
          style={{
            padding: dimensions[4],
            borderRadius: borderRadii.md,
            borderWidth: 1.2,
            borderColor: colors.divider.dividerGreenDiv,
            backgroundColor: colors.greenShades.gShadesGreen_10,
            alignItems: 'center',
            justifyContent: 'center',
            gap: dimensions[3],
            marginTop: dimensions[2],
          }}
        >
          <StyledText style={{ textAlign: 'center' }} variant="b2-m">
            Preference saved. Set an alert, and we'll notify you when we find a
            match.
          </StyledText>
          <PrimaryButton
            borderWidth={0}
            isDisabled={isNotifyMeCtaDisabled}
            label={'Notify me'}
            size="md"
            icon={
              bottomSheetMeta.notifyMeBoxMeta.ctaEnabled ? (
                <BellIcon color={colors.common.white} />
              ) : (
                <TickIcon color={colors.background.blueDisabled} />
              )
            }
            textColor={
              bottomSheetMeta.notifyMeBoxMeta.ctaEnabled
                ? colors.typography.typoWhite
                : colors.background.blueDisabled
            }
            onPress={() => {
              onNotifyMeClicked();
              setIsNotifyMeCtaDisabled(true);
              SendEventForInvalidBottomSheetEvents();
            }}
          />
        </View>
      )}
      {!!bottomSheetMeta?.searchSuggestions && (
        <View
          style={{
            padding: dimensions[3],
            backgroundColor: colors.primary.blueShadesBlue_10,
            borderRadius: borderRadii.md,
            borderWidth: 1.2,
            borderColor: colors.divider.dividerWhiteDiv,
            marginTop: dimensions[3],
          }}
        >
          {!!bottomSheetMeta?.searchSuggestions?.heading && (
            <StyledText variant="h4">
              {bottomSheetMeta.searchSuggestions.heading}
            </StyledText>
          )}
          {!!bottomSheetMeta?.searchSuggestions?.suggestions?.length && (
            <View style={{ marginTop: dimensions[3], gap: dimensions[3] }}>
              {bottomSheetMeta.searchSuggestions.suggestions.map(
                (suggestion) => (
                  <View key={suggestion.title + suggestion.subtitle}>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.onyx,
                      }}
                    >
                      {'• '}
                      {suggestion.title}
                    </StyledText>
                    <StyledText
                      variant="c1-m"
                      style={{
                        color: colors.typography.typoSecondary,
                      }}
                    >
                      {suggestion.subtitle}
                    </StyledText>
                  </View>
                )
              )}
            </View>
          )}
        </View>
      )}
      {renderCta(bottomSheetMeta?.cta1)}
      {renderCta(bottomSheetMeta?.cta2)}
    </View>
  );
};
