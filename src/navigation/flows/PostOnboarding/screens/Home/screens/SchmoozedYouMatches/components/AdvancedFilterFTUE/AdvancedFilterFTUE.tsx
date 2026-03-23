import { StyledText, Triangle } from '@components';
import { FilterWhiteIcon } from '@components/oasis/Icon/Filter/FilterIcon';
import { Modal, Pressable, View } from 'react-native';
import { memo, useCallback } from 'react';
// import { AnalyticsManager, EventEnum } from '@managers';
import { useInitDataMutation } from '@hooks';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';

interface AdvancedFilterFTUEProps {
  isVisible: boolean;
  onClose: () => void;
  onPressAction: () => void;
  activeFilterCount: number;
}

const AdvancedFilterFTUE = ({
  isVisible,
  onClose,
  onPressAction,
  activeFilterCount,
}: AdvancedFilterFTUEProps) => {
  const { mutate: initMutate } = useInitDataMutation();
  const hideFTUE = useCallback(() => {
    initMutate({ syAdvancedFilterFTUEShown: true });
  }, [initMutate]);

  const handleClose = useCallback(() => {
    hideFTUE();
    onClose();
  }, [onClose, hideFTUE]);

  const handlePressAction = useCallback(() => {
    hideFTUE();
    onPressAction();
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.SchmoozedYouScreen,
    //   eventName: 'Search CTA Clicked',
    //   properties: {
    //     u2_pokes: u2_pokes_count,
    //     pokeProfiles: pokeProfilesCount,
    //     syProfiles: syProfilesCount,
    //   },
    // });
  }, [onPressAction, hideFTUE]);

  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="fade"
      visible={isVisible}
    >
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <LinearGradient
          end={{ x: 0, y: 1 }}
          locations={[0, 0.5, 0.7519, 1]}
          start={{ x: 0, y: 0 }}
          style={styles.gradient}
          colors={[
            'rgba(102, 102, 102, 0)',
            'rgba(0, 0, 0, 0.48)',
            'rgba(0, 0, 0, 0.72)',
            'rgba(0, 0, 0, 0.8)',
          ]}
        >
          <View style={styles.contentWrapper}>
            <View style={styles.tooltip}>
              <StyledText variant="b2-m">
                Filter your matches instantly
              </StyledText>
            </View>
            <View style={styles.triangleWrapper}>
              <Triangle
                color={colors.greenShades.gShadesGreen_10}
                position="down"
                size={6}
              />
            </View>
            <Pressable style={styles.button} onPress={handlePressAction}>
              <View
                style={[
                  styles.iconWrapper,
                  activeFilterCount > 0 && { gap: 12 },
                ]}
              >
                <FilterWhiteIcon />
                {activeFilterCount > 0 && (
                  <View style={styles.badge}>
                    <StyledText style={styles.badgeText} variant="c1-m">
                      {activeFilterCount}
                    </StyledText>
                  </View>
                )}
                <StyledText style={styles.whiteText} variant="h4">
                  More filters
                </StyledText>
              </View>
            </Pressable>
          </View>
        </LinearGradient>
      </Pressable>
    </Modal>
  );
};

export default memo(AdvancedFilterFTUE);
