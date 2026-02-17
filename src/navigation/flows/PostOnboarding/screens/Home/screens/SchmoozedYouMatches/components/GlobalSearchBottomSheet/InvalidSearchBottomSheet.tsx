import { BellIcon, PrimaryButton, StyledText, TickIcon } from '@components';
import {
  BottomSheetMeta,
  BottomSheetMetaType,
  CtaType,
} from '@api/v3/matches/types';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useEffect, useState } from 'react';

import Arrow from '@components/oasis/Icon/Arrow';
import FastImage from '@d11/react-native-fast-image';
import { MatchLocationCard } from '@navigation/flows/PostOnboarding/screens/Preferences/components/Settings/components';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import { useNavigation } from '@react-navigation/native';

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
              style={styles.ctaPressable}
              onPress={() => {
                onClose?.();
                SendEventForInvalidBottomSheetEvents();
                navigation.navigate('Preferences', {
                  preference: PreferenceTypes.MATCH_PREFERENCE,
                });
              }}
            >
              <StyledText style={styles.ctaText} variant="h4">
                {'Update match preference'}
              </StyledText>
              <Arrow color={colors.primary.yaleBlue} />
            </Pressable>
          );
        case CtaType.TRAVEL_PASS_PURCHASE_NUDGE:
          return (
            <MatchLocationCard
              style={styles.matchLocationCard}
              onPress={onPressMatchLocation}
            />
          );
        case CtaType.TRAVEL_PASS_UPDATE_MATCH_LOCATION:
          return (
            <MatchLocationCard
              hideNudge
              style={styles.matchLocationCardWithBorder}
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
    <View style={styles.container}>
      <FastImage
        style={styles.image}
        source={
          bottomSheetMeta?.type === BottomSheetMetaType.NO_RESULTS_FOUND
            ? require('@images/schmoozed-you-matches-screen/no-results.png')
            : require('@images/profile-verification-screen/warning.webp')
        }
      />
      {!!bottomSheetMeta?.title && (
        <StyledText style={styles.titleText} variant="h3">
          {bottomSheetMeta.title}
          {bottomSheetMeta?.type === BottomSheetMetaType.NO_RESULTS_FOUND && (
            <StyledText style={styles.resultsNotFoundText} variant="h3">
              {' '}
              results not found
            </StyledText>
          )}
        </StyledText>
      )}
      {!!bottomSheetMeta?.body && (
        <StyledText style={styles.bodyText} variant="b2-m">
          {bottomSheetMeta.body}
        </StyledText>
      )}

      {!!bottomSheetMeta?.notifyMeBoxMeta?.show && (
        <View style={styles.notifyMeBox}>
          <StyledText style={styles.centeredText} variant="b2-m">
            Preference saved. Set an alert, and we&apos;ll notify you when we find a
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
        <View style={styles.searchSuggestionsContainer}>
          {!!bottomSheetMeta?.searchSuggestions?.heading && (
            <StyledText variant="h4">
              {bottomSheetMeta.searchSuggestions.heading}
            </StyledText>
          )}
          {!!bottomSheetMeta?.searchSuggestions?.suggestions?.length && (
            <View style={styles.suggestionsList}>
              {bottomSheetMeta.searchSuggestions.suggestions.map(
                (suggestion) => (
                  <View key={suggestion.title + suggestion.subtitle}>
                    <StyledText style={styles.suggestionTitle} variant="b2-m">
                      {'• '}
                      {suggestion.title}
                    </StyledText>
                    <StyledText
                      style={styles.suggestionSubtitle}
                      variant="c1-m"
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

const styles = StyleSheet.create({
  bodyText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
  container: {
    alignContent: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
    padding: 12,
    paddingHorizontal: dimensions[5],
    paddingTop: 0,
  },
  ctaPressable: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
  },
  ctaText: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
  image: {
    alignSelf: 'center',
    height: dimensions[10],
    width: dimensions[10],
  },
  matchLocationCard: {
    backgroundColor: colors.primary.blueShadesBlue_10,
  },
  matchLocationCardWithBorder: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerWhiteDiv,
    borderWidth: 1,
  },
  notifyMeBox: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderColor: colors.divider.dividerGreenDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1.2,
    gap: dimensions[3],
    justifyContent: 'center',
    marginTop: dimensions[2],
    padding: dimensions[4],
  },
  resultsNotFoundText: {
    color: colors.typography.onyx,
  },
  searchSuggestionsContainer: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1.2,
    marginTop: dimensions[3],
    padding: dimensions[3],
  },
  suggestionSubtitle: {
    color: colors.typography.typoSecondary,
  },
  suggestionTitle: {
    color: colors.typography.onyx,
  },
  suggestionsList: {
    gap: dimensions[3],
    marginTop: dimensions[3],
  },
  titleText: {
    textAlign: 'center',
  },
});
