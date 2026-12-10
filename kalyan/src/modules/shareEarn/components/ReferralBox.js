import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Copy } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const ReferralBox = ({ code = "354hdu32832", onCopy }) => {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>Your referral code</Text>
            <View style={styles.row}>
                <View style={styles.codeContainer}>
                    <Text style={styles.codeText}>{code}</Text>
                </View>
                <TouchableOpacity activeOpacity={0.8} onPress={onCopy}>
                    <LinearGradient
                        colors={['#FFEFC2', '#F0A71E']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.copyButton}
                    >
                        <Copy size={RF(22)} color={COLORS.BLACK} />
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ReferralBox;

const styles = StyleSheet.create({
    container: {
        width: '100%',
        marginTop: RF(20),
        marginBottom: RF(30),
    },
    label: {
        color: COLORS.GREY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(10),
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(10),
    },
    codeContainer: {
        flex: 1,
        height: RF(55),
        borderWidth: 1.5,
        borderColor: COLORS.PRIMARY,
        borderStyle: 'dashed',
        borderRadius: RF(30),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(240, 167, 30, 0.05)',
    },
    codeText: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
        letterSpacing: 1,
    },
    copyButton: {
        width: RF(55),
        height: RF(55),
        borderRadius: RF(12),
        justifyContent: 'center',
        alignItems: 'center',
    },
});
