import { Pressable, View } from 'react-native';
import { useFetchAvailableItems } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import { Show, StyledText } from '@components';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import type { Props } from './types';

const ActionSection = ({
  onSchmooze,
  onSnooze,
  onSuperVibe,
  onReportPress,
  onClosePress,
  variant,
  fromGuideModal,
  matchType,
  show2xBlocker = false,
  showClose = false,
}: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const totalSupervibes = availableItems?.itemsAvailable?.superlike ?? 0;
  const isAMatchRec = variant == 'green' && matchType === 'pending';

  return (
    <View style={[styles.wrapper, styles.buttonsWrapper]}>
      <LinearGradient
        locations={[0, 0.15, 0.35, 0.5, 1]}
        style={styles.bgOverlay}
        colors={
          isAMatchRec
            ? ['#EBFFAF', '#FBFFF0', '#FFFFFF', '#FFFFFF', '#FFFFFF']
            : ['#DEEDF7', '#F7FBFD', '#FFFFFF', '#FFFFFF', '#FFFFFF']
        }
      />
      <StyledText style={styles.likeThisProfileText}>
        LIKE THIS PROFILE?
      </StyledText>
      {isAMatchRec ? (
        <View style={styles.matchRecButtonsRow}>
          <Pressable
            style={styles.button}
            onPress={showClose ? onClosePress : onSnooze}
          >
            <FastImage
              resizeMode="contain"
              style={styles.buttonIcon}
              source={
                showClose
                  ? require('@images/match-recommendation-screen/close-circle.webp')
                  : require('@images/match-recommendation-screen/snooze.webp')
              }
            />
          </Pressable>
          <Pressable style={styles.button} onPress={onSuperVibe}>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/super.webp')}
              style={[styles.buttonIcon, { width: 98 }]}
            />
            <Show when={totalSupervibes > 0}>
              <View style={styles.supervibeBalance}>
                <StyledText style={styles.balance} variant="b2-m">
                  {`${totalSupervibes} left`}
                </StyledText>
              </View>
            </Show>
          </Pressable>
          <Pressable style={styles.button} onPress={onSchmooze}>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/schmooze.webp')}
              style={styles.buttonIcon}
            />
          </Pressable>
        </View>
      ) : (
        <View style={styles.buttonsRow}>
          <Pressable
            style={styles.syButton}
            onPress={showClose ? onClosePress : onSnooze}
          >
            <FastImage
              resizeMode="contain"
              style={styles.syButtonIcon}
              source={
                showClose
                  ? require('@images/match-recommendation-screen/close-circle-button.webp')
                  : require('@images/match-recommendation-screen/snooze-button.webp')
              }
            />
          </Pressable>
          <Pressable style={styles.syButton} onPress={onSchmooze}>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/schmooze-button.webp')}
              style={styles.syButtonIcon}
            />
          </Pressable>
        </View>
      )}
      <Show when={!fromGuideModal && !show2xBlocker}>
        <Pressable style={styles.reportProfileButton} onPress={onReportPress}>
          <StyledText style={styles.reportProfileText}>
            Report Profile
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default ActionSection;
