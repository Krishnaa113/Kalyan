import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { formatAmount } from '../../../shared/utils/amountUtils';

const StatCard = ({ value, label }) => (
    <View style={styles.statCard}>
        <View style={styles.amountContainerSmall}>
            <Text style={styles.currencySmall}>₹</Text>
            <Text style={styles.amountSmall}>{formatAmount(value)}</Text>
        </View>
        <Text style={styles.statLabel}>{label}</Text>
    </View>
);

export default StatCard;

const styles = StyleSheet.create({
    statCard: {
        backgroundColor: COLORS.SURFACE,
        width: '32%',
        paddingVertical: RF(20),
        borderRadius: RF(10),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    amountContainerSmall: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: RF(5),
    },
    currencySmall: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginRight: RF(2),
    },
    amountSmall: {
        color: COLORS.BLACK,
        fontSize: RF(22),
        fontFamily: FONTS.MEDIUM,
    },
    statLabel: {
        color: COLORS.GREY || '#8F98B2',
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
    },
});
