import { PrimaryButton, StyledText } from '@components';
import { WarningIcon } from '@components/oasis/Icon/utils';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import React, { RefObject, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import useBlockUserMutation from '@hooks/chatData/useBlockUserMutation';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';

interface Props {
  onClickIgnore: () => void;
  onClickReport: () => Promise<void>;
  blurTarget?: RefObject<View | null>;
}

const CatfishNew = ({
  onClickIgnore: _onClickIgnore,
  onClickReport,
  blurTarget,
}: Props) => {
  const { isLoading } = useBlockUserMutation({});
  const [userReported, setUserReported] = React.useState(false);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CatfishAlertPopup,
      eventName: 'Appeared',
    });
  }, []);
  if (userReported) {
    return (
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <View style={styles.container}>
          <LinearGradient
            colors={['#0A273E', '#071C2C']}
            end={{ x: 0, y: 1 }}
            start={{ x: 0, y: 0 }}
            style={styles.sheet}
          >
            <View style={{ gap: dimensions[4], alignItems: 'center' }}>
              <FastImage
                source={require('@images/chat-screen/dating-coach.webp')}
                style={{ width: 60, height: 60 }}
              />
              <StyledText
                variant="h3"
                style={{
                  color: colors.typography.typoWhite,
                  textAlign: 'center',
                }}
              >
                Now you are safe from this profile
              </StyledText>
              <StyledText
                variant="b1-m"
                style={{
                  color: colors.typography.blueDisabled,
                  textAlign: 'center',
                }}
              >
                This profile was reported for catfishing successfully.
              </StyledText>
            </View>
          </LinearGradient>
        </View>
      </View>
    );
  }
  return (
    <>
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <BlurView
          blurMethod="dimezisBlurView"
          blurTarget={blurTarget}
          style={StyleSheet.absoluteFill}
          tint="dark"
        />
        <View pointerEvents="box-none" style={styles.container}>
          <View style={{ alignItems: 'center', gap: dimensions[2] }}>
            <FastImage
              source={require('@images/chat-screen/dating-coach.webp')}
              style={styles.image}
            />
            <StyledText
              style={{ color: colors.background.arcticBlue }}
              variant="h3"
            >
              Hey! Be careful
            </StyledText>
          </View>
          <LinearGradient
            colors={['#0A273E', '#071C2C']}
            end={{ x: 0, y: 1 }}
            start={{ x: 0, y: 0 }}
            style={styles.sheet}
          >
            <View style={{ gap: dimensions[4] }}>
              <View style={{ gap: dimensions[3] }}>
                <StyledText
                  variant="b2-b"
                  style={{
                    color: colors.semantics.cinnamonRedRed_1,
                    textAlign: 'center',
                  }}
                >
                  Catfish Alert!
                </StyledText>
                <StyledText
                  variant="b1-m"
                  style={{
                    color: colors.typography.typoWhite,
                    textAlign: 'center',
                  }}
                >
                  This profile looks fraudulent. Would you like to report?
                </StyledText>
                <View style={{ height: dimensions[3] }} />
                <PrimaryButton
                  label="Report & Block"
                  textColor={colors.semantics.cinnamonRed}
                  variant="white"
                  icon={
                    <WarningIcon
                      color={colors.semantics.cinnamonRed}
                      size={dimensions[5]}
                    />
                  }
                  onPress={async () => {
                    await onClickReport();
                    setUserReported(true);
                  }}
                />
                <StyledText
                  variant="b1-m"
                  style={{
                    color: colors.background.tidalGreen,
                    textAlign: 'center',
                  }}
                  onPress={() => {
                    AnalyticsManager.logEvent({
                      eventType: EventEnum.CatfishAlertPopup,
                      eventName: 'Clicked Ignore',
                    });
                    _onClickIgnore();
                  }}
                >
                  Ignore
                </StyledText>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>
      {!!isLoading && (
        <View style={StyleSheet.absoluteFill}>
          <LoaderModal />
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  alertRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.typography.typoWhite,
    borderRadius: 2,
    height: 4,
    marginBottom: dimensions[4],
    opacity: 0.3,
    width: 40,
  },
  image: {
    height: 80,
    width: 80,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: dimensions[4],
    padding: dimensions[6],
    width: '100%',
  },
});

export default React.memo(CatfishNew);
