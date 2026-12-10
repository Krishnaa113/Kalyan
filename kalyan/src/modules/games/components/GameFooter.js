import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const GameFooter = ({ totalAmount, onSubmit }) => {
    return (
        <View style={styles.footerContainer}>
            <View style={styles.amountSection}>
                <Text style={styles.amountLabel}>Total Amount</Text>
                <Text style={styles.amountValue}>{totalAmount}</Text>
            </View>
            <TouchableOpacity onPress={onSubmit} activeOpacity={0.8}>
                <LinearGradient
                    colors={['#FFEFC2', '#F0A71E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitButton}
                >
                    <Text style={styles.submitText}>Submit</Text>
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );
};

export default GameFooter;

const styles = StyleSheet.create({
    footerContainer: {
        backgroundColor: '#1E1F23',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: RF(20),
        paddingVertical: RF(15),
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        borderTopLeftRadius: RF(20),
        borderTopRightRadius: RF(20),
    },
    amountSection: {
        justifyContent: 'center',
    },
    amountLabel: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
    },
    amountValue: {
        color: COLORS.WHITE,
        fontSize: RF(22),
        fontFamily: FONTS.BOLD,
        marginTop: RF(2),
    },
    submitButton: {
        borderRadius: RF(50),
        height: RF(50),
        width: RF(150),
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitText: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
});
