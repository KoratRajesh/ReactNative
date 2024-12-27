import { Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BottomModal, BottomModalRef, StyledText, TickIcon } from '@components';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import { colors } from '@foundation';
import {
  useFetchSyBucketData,
  useFetchSYFilters,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';
import { useCallback, useRef } from 'react';
import VerificationModal from '../VerificationModal';

const VerificationFilter = () => {
  const { data: onlyVerifiedProfiles } = useFetchSYFilters({
    select: (data) => data.onlyVerifiedProfiles,
  });

  const { toggleVerificationFilter } = useFetchSyBucketData();

  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const verificationModalRef = useRef<BottomModalRef>(null);

  const onPressCheckbox = useCallback(() => {
    if (verificationState === 'VERIFIED') {
      toggleVerificationFilter();
    } else {
      verificationModalRef.current?.present();
    }
  }, [toggleVerificationFilter, verificationState]);

  return (
    <Pressable style={styles.wrapper} onPress={onPressCheckbox}>
      <FastImage
        source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
        style={styles.verifyBadge}
      />
      <StyledText style={styles.text} variant="b2-m">
        See verified profiles only
      </StyledText>
      <Checkbox
        icon={<TickIcon color={colors.common.white} />}
        isSelected={onlyVerifiedProfiles ?? false}
        onPress={onPressCheckbox}
      />
      <BottomModal ref={verificationModalRef}>
        <VerificationModal
          onClose={() => verificationModalRef.current?.dismiss()}
        />
      </BottomModal>
    </Pressable>
  );
};

export default VerificationFilter;
