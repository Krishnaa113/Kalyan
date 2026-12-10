import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const CommissionCard = ({ amount = "0" }) => {
    return (
        <View style={styles.card}>
            <Text style={styles.label}>Commission</Text>
            <View style={styles.amountContainer}>
                <Text style={styles.currencySymbol}>₹</Text>
                <Text style={styles.amountText}>{amount}</Text>
            </View>
        </View>
    );
};

export default CommissionCard;

const styles = StyleSheet.create({
    card: {
        width: '100%',
        height: RF(180),
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(12),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        marginBottom: RF(20),
    },
    label: {
        color: COLORS.BLACK,
        fontSize: RF(22),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(10),
    },
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    currencySymbol: {
        color: COLORS.BLACK,
        fontSize: RF(24),
        fontFamily: FONTS.MEDIUM,
        marginRight: RF(8),
        marginTop: RF(5),
    },
    amountText: {
        color: COLORS.BLACK,
        fontSize: RF(50),
        fontFamily: FONTS.BOLD || 'System',
    },
});
