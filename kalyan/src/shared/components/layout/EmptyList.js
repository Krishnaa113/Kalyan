import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Inbox } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../constant';

const EmptyList = ({ message = 'No data available', icon: Icon = Inbox }) => {
    return (
        <View style={styles.container}>
            <View style={styles.iconContainer}>
                <Icon size={RF(60)} color={COLORS.GREY} strokeWidth={1} />
            </View>
            <Text style={styles.message}>{message}</Text>
        </View>
    );
};

export default EmptyList;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: RF(50),
    },
    iconContainer: {
        marginBottom: RF(15),
        opacity: 0.5,
    },
    message: {
        color: COLORS.GREY,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
        textAlign: 'center',
    },
});
