import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const BalanceCard = ({ title, value, showBadge }) => (
    <View style={styles.winningCard}>
        <Text style={styles.cardLabel}>{title}</Text>
        <View style={styles.amountContainer}>
            <Text style={styles.currency}>₹</Text>
            <Text style={styles.amount}>{value}</Text>
        </View>
        {showBadge && (
            <View style={styles.badge}>
                <Text style={styles.badgeText}>100% Safe & Secure</Text>
            </View>
        )}
    </View>
);

export default BalanceCard;

const styles = StyleSheet.create({
    winningCard: {
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(10),
        padding: RF(10),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        flex: 1,
    },
    cardLabel: {
        color: COLORS.BLACK,
        fontSize: RF(12),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(5),
    },
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: RF(6),
    },
    currency: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginRight: RF(2),
    },
    amount: {
        color: COLORS.BLACK,
        fontSize: RF(24),
        fontFamily: FONTS.MEDIUM,
    },
    badge: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: RF(8),
        paddingVertical: RF(3),
        borderRadius: RF(10),
    },
    badgeText: {
        color: COLORS.WHITE,
        fontSize: RF(10),
        fontFamily: FONTS.MEDIUM,
    },
});
