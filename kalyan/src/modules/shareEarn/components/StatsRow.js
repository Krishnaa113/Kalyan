import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const StatsRow = ({ label, value }) => {
    return (
        <View style={styles.row}>
            <Text style={styles.labelText}>{label}</Text>
            <Text style={styles.valueText}>{value}</Text>
        </View>
    );
};

export default StatsRow;

const styles = StyleSheet.create({
    row: {
        width: '100%',
        height: RF(50),
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(10),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: RF(15),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        marginTop: RF(15),
    },
    labelText: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
    valueText: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD || 'System',
    },
});
