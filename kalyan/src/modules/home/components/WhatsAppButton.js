import React from 'react';
import { Image, StyleSheet, Pressable } from 'react-native';
import { RF } from '../../../shared/constant';
import { openWhatsApp } from '../../../shared/utils/linkingUtils';

const WHATSAPP_GREEN = '#25D366';

const WhatsAppButton = ({ phoneNumber }) => {

    const handlePress = () => {
        if (phoneNumber) {
            openWhatsApp(phoneNumber);
        }
    };

    return (
        <Pressable
            style={styles.fab}
            onPress={handlePress}
        >
            <Image
                source={{ uri: 'https://cdn-icons-png.flaticon.com/512/124/124034.png' }}
                style={styles.icon}
            />
        </Pressable>
    );
};

export default WhatsAppButton;

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        bottom: RF(20),
        right: RF(20),
        width: RF(56),
        height: RF(56),
        borderRadius: RF(28),
        backgroundColor: WHATSAPP_GREEN,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        zIndex: 999,
        overflow: 'hidden'
    },
    icon: {
        width: RF(45),
        height: RF(45),
        resizeMode: 'contain',
        // tintColor: '#FFFFFF',
    },
});
