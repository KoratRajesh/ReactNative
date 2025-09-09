import StyledText from '@components/oasis/StyledText';
import FastImage from '@d11/react-native-fast-image';
import { BaseButton } from '@components/oasis/Button';
import { GenericCenterModalProps } from './types';
import { CenterModal } from '@components';
import React from 'react';
import {View} from 'react-native';
import styles from './styles';

const GenericCenterModal = React.memo(({
  ref,
 imageSource,
 title,
 primaryCtaTitle,
 secondaryCTATitle,
 primaryCtaAction,
 secondaryCtaAction
}: GenericCenterModalProps) => {
    return <CenterModal ref={ref} >
        <View style={styles.container}>
        {!!imageSource && <FastImage source={{uri:imageSource}} style={styles.image}/>}
        <View style={styles.spacer}/>
        {!!title && <StyledText style={styles.title} variant='h4'>
            {title}
            </StyledText>}
            {!!primaryCtaTitle && <View style={styles.primaryButtonContainer}><BaseButton label={primaryCtaTitle}  size='sm' onPress={primaryCtaAction}/></View>}
            {!!secondaryCTATitle && <StyledText style={styles.secondaryText} onPress={secondaryCtaAction}>
                {secondaryCTATitle}
                </StyledText>}
        </View>
    </CenterModal>
})

export default GenericCenterModal