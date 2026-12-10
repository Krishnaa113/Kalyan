import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const WhatsAppSupport = ({ number = "+91 0011223344", onPress }) => {
    return (
        <TouchableOpacity activeOpacity={0.8} style={styles.container} onPress={onPress}>
            <View style={styles.leftSection}>
                <View style={styles.iconCircle}>
                    <Image
                        source={{ uri: 'https://cdn-icons-png.flaticon.com/512/124/124034.png' }}
                        style={styles.whatsappIcon}
                    />
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.numberText}>{number}</Text>
                    <Text style={styles.label}>Whatsapp</Text>
                </View>
            </View>

            <View style={styles.handContainer}>
                <Image
                    source={{ uri: 'https://cdn-icons-png.flaticon.com/512/2636/2636336.png' }}
                    style={styles.handIcon}
                />
            </View>
        </TouchableOpacity>
    );
};

export default WhatsAppSupport;

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: RF(85),
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(12),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: RF(15),
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        marginTop: RF(40),
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconCircle: {
        width: RF(55),
        height: RF(55),
        borderRadius: RF(27.5),
        backgroundColor: COLORS.WHITE,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden'
    },
    whatsappIcon: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
    },
    textContainer: {
        marginLeft: RF(15),
    },
    numberText: {
        color: COLORS.WHITE,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    label: {
        color: COLORS.GREY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
    },
    handContainer: {
        width: RF(40),
        height: RF(40),
        justifyContent: 'center',
        alignItems: 'center',
    },
    handIcon: {
        width: '100%',
        height: '100%',
        tintColor: COLORS.WHITE,
        resizeMode: 'contain',
    },
});
