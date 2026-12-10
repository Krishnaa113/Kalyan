import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const AmountInputCard = ({ amount, onAmountChange }) => {
    return (
        <View style={styles.card}>
            <Text style={styles.title}>Enter Amount</Text>

            <View style={styles.inputRow}>
                <Text style={styles.currency}>₹</Text>
                <TextInput
                    style={styles.input}
                    value={amount}
                    onChangeText={onAmountChange}
                    keyboardType="number-pad"
                    placeholder="0"
                    placeholderTextColor={COLORS.GREY}
                    cursorColor={COLORS.BLACK}
                    autoFocus={true}
                    maxLength={5}
                />
            </View>

            <View style={styles.badge}>
                <Text style={styles.badgeText}>100% Safe & Secure</Text>
            </View>
        </View>
    );
};

export default AmountInputCard;

const styles = StyleSheet.create({
    card: {
        width: '100%',
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(12),
        padding: RF(25),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        marginTop: RF(20),
    },
    title: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(10),
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: RF(10),
        backgroundColor: COLORS.BACKGROUND,
        borderRadius: RF(12),
        paddingHorizontal: RF(16),
        paddingVertical: RF(8),
        minWidth: '80%',
        justifyContent: 'center',
    },
    currency: {
        color: COLORS.BLACK,
        fontSize: RF(24),
        fontFamily: FONTS.MEDIUM,
        marginTop: RF(5),
    },
    input: {
        color: COLORS.BLACK,
        fontSize: RF(48),
        fontFamily: FONTS.BOLD || 'System',
        minWidth: RF(50),
    },
    badge: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: RF(20),
        paddingVertical: RF(8),
        borderRadius: RF(20),
    },
    badgeText: {
        color: COLORS.WHITE,
        fontSize: RF(13),
        fontFamily: FONTS.MEDIUM,
    },
});
