import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { dateTimeFormat } from '../../../shared/utils/dateUtils';

const NotificationCard = ({ item, index }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 600,
            delay: index * 50,
            useNativeDriver: true
        }).start();
    }, []);

    const animatedStyle = {
        opacity: animatedValue,
        transform: [
            {
                translateY: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0]
                })
            }
        ]
    };

    return (
        <Animated.View style={[styles.card, animatedStyle]}>
            <View style={styles.leftIndicator} />
            <View style={styles.content}>
                <Text style={styles.titleText} numberOfLines={1}>
                    {item?.title || 'Notification'}
                </Text>
                <Text style={styles.messageText} numberOfLines={5}>
                    {item?.message}
                </Text>
                <Text style={styles.timeText}>
                    {dateTimeFormat(item?.createdAt)}
                </Text>
            </View>
        </Animated.View>
    );
};

export default NotificationCard;

const styles = StyleSheet.create({
    card: {
        width: '100%',
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(10),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        position: 'relative',
        overflow: 'hidden',
        marginBottom: RF(15),
    },
    leftIndicator: {
        position: 'absolute',
        left: 0,
        top: RF(15),
        bottom: RF(15),
        width: RF(3),
        backgroundColor: COLORS.PRIMARY,
        borderTopRightRadius: RF(4),
        borderBottomRightRadius: RF(4),
    },
    content: {
        padding: RF(15),
        paddingLeft: RF(20),
    },
    titleText: {
        color: COLORS.PRIMARY,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(5),
    },
    messageText: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        lineHeight: RF(20),
        marginBottom: RF(10),
    },
    timeText: {
        color: COLORS.SECONDARY,
        fontSize: RF(11),
        fontFamily: FONTS.MEDIUM,
        alignSelf: 'flex-end',
    },
});
