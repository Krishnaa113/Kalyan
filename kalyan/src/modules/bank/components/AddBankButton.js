import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import { RF } from '../../../shared/constant';
import { Smartphone } from 'lucide-react-native';

const AddBankButton = ({ onPress }) => {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { bottom: insets.bottom + RF(20) }]}>
            <PrimaryButton
                title="Add Account"
                onPress={onPress}
                containerStyle={styles.button}
                Icon={Smartphone}
                height={RF(45)}
                textStyle={styles.buttonText}
            />
        </View>
    );
};

export default AddBankButton;

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    button: {
        width: '50%',
    },
    buttonText: {
        fontSize: RF(14),
    },
});
