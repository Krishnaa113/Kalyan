import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Trophy, Target, Clock, RotateCcw } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { formatAmount } from '../../../shared/utils/amountUtils';
import { dateFormate, timeFormate } from '../../../shared/utils/dateUtils';

const BetHistoryItem = ({ item, index }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 600,
            delay: index * 50,
            useNativeDriver: true,
        }).start();
    }, []);

    const animatedStyle = {
        opacity: animatedValue,
        transform: [
            {
                translateY: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                }),
            },
        ],
    };

    const getStatusDetails = (status) => {
        switch (status?.toUpperCase()) {
            case 'WIN':
                return {
                    label: 'WIN',
                    color: COLORS.GREEN || '#4CAF50',
                    bg: 'rgba(76, 175, 80, 0.1)',
                    icon: <Trophy size={RF(18)} color={COLORS.WHITE} />
                };
            case 'LOSS':
                return {
                    label: 'LOSS',
                    color: COLORS.RED || '#F44336',
                    bg: 'rgba(244, 67, 54, 0.1)',
                    icon: <Target size={RF(18)} color={COLORS.WHITE} />
                };
            case 'PENDING':
                return {
                    label: 'PENDING',
                    color: COLORS.YELLOW || '#FFB300',
                    bg: 'rgba(255, 179, 0, 0.1)',
                    icon: <Clock size={RF(18)} color={COLORS.WHITE} />
                };
            case 'REFUND':
                return {
                    label: 'REFUND',
                    color: COLORS.BLUE || '#2196F3',
                    bg: 'rgba(33, 150, 243, 0.1)',
                    icon: <RotateCcw size={RF(18)} color={COLORS.WHITE} />
                };
            default:
                return {
                    label: status || 'UNKNOWN',
                    color: COLORS.GREY,
                    bg: 'rgba(143, 152, 178, 0.1)',
                    icon: <Clock size={RF(18)} color={COLORS.WHITE} />
                };
        }
    };

    const statusObj = getStatusDetails(item.status);
    const sessionLabel = (item.session || (item.isOpen ? 'open' : 'close')).toUpperCase();

    // Extract bet number from dynamic keys
    const betNumberKeys = [
        'openDigit', 'closeDigit',
        'openjodiDigit', 'closejodiDigit',
        'openSinglePanna', 'closeSinglePanna',
        'openDoublePanna', 'closeDoublePanna',
        'openTriplePanna', 'closeTriplePanna',
        'openHalfSangam', 'closeHalfSangam',
        'openFullSangam', 'closeFullSangam',
        'betNumber' // Fallback for old records
    ];

    const displayNumber = (() => {
        if (item.openFullSangam && item.closeFullSangam) {
            return `${item.openFullSangam}-${item.closeFullSangam}`;
        }
        if (item.openHalfSangam && item.closeHalfSangam) {
            return `${item.openHalfSangam}-${item.closeHalfSangam}`;
        }
        if (item.openHalfSangam) {
            return item.openHalfSangam; // old 0–27 bets
        }
        return item.betNumber || betNumberKeys.reduce((acc, key) => acc || item[key], '') || '--';
    })();

    // Extract result number from the bet item
    const resultNumber = item.resultNumber || '--';

    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <View style={styles.leftSection}>
                <View style={[styles.iconCircle, { backgroundColor: statusObj.color }]}>
                    {statusObj.icon}
                </View>
                <View style={styles.details}>
                    <Text numberOfLines={1} style={styles.title}>
                        {item?.marketId?.name || 'Unknown Market'}
                    </Text>
                    <View style={styles.gameInfoContainer}>
                        <Text style={styles.gameLabel}>{item?.gameName || item?.gameId?.name || '--'}</Text>
                        <View style={styles.bullet} />
                        <Text style={styles.numberLabel}>Number: {displayNumber}</Text>
                    </View>
                    {resultNumber !== '--' && (
                        <View style={styles.resultContainer}>
                            <Text style={styles.resultLabel}>Result: </Text>
                            <Text style={styles.resultNumber}>{resultNumber}</Text>
                        </View>
                    )}
                    <View style={styles.sessionBadge}>
                        <Text style={styles.sessionText}>SESSION: {sessionLabel}</Text>
                    </View>
                </View>
            </View>
            <View style={styles.rightSection}>
                <Text style={styles.amount}>
                    {formatAmount(item?.amount || 0)} ₹
                </Text>

                {item?.gameId?.rate && (
                    <Text style={styles.multiplier}>
                        x{item.gameId.rate}
                    </Text>
                )}

                {statusObj.label === 'WIN' && item?.winAmount > 0 && (
                    <Text style={[styles.amount, styles.winAmount]}>
                        +{formatAmount(item.winAmount)} ₹
                    </Text>
                )}

                <View style={[styles.statusBadge, { backgroundColor: statusObj.bg }]}>
                    <Text style={[styles.statusText, { color: statusObj.color }]}>{statusObj.label}</Text>
                </View>

                <Text style={styles.dateTime}>
                    {timeFormate(item?.createdAt)} • {dateFormate(item?.createdAt, 'DD MMM')}
                </Text>
            </View>
        </Animated.View>
    );
};

export default BetHistoryItem;

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(14),
        paddingVertical: RF(15),
        paddingHorizontal: RF(12),
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        marginBottom: RF(10),
        elevation: 3,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconCircle: {
        width: RF(40),
        height: RF(40),
        borderRadius: RF(20),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: RF(12),
    },
    details: {
        flex: 1,
        justifyContent: 'center',
    },
    title: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(2),
    },
    gameInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: RF(4),
    },
    gameLabel: {
        color: COLORS.GREY,
        fontSize: RF(11),
        fontFamily: FONTS.REGULAR,
    },
    bullet: {
        width: RF(3),
        height: RF(3),
        borderRadius: RF(1.5),
        backgroundColor: COLORS.GREY,
        marginHorizontal: RF(6),
    },
    numberLabel: {
        color: COLORS.PRIMARY,
        fontSize: RF(11),
        fontFamily: FONTS.BOLD,
    },
    resultContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: RF(4),
        marginBottom: RF(4),
    },
    resultLabel: {
        color: COLORS.GREY,
        fontSize: RF(11),
        fontFamily: FONTS.REGULAR,
    },
    resultNumber: {
        color: COLORS.RED,
        fontSize: RF(12),
        fontFamily: FONTS.BOLD,
    },
    sessionBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: RF(6),
        paddingVertical: RF(2),
        borderRadius: RF(4),
        alignSelf: 'flex-start',
    },
    sessionText: {
        color: COLORS.GREY,
        fontSize: RF(9),
        fontFamily: FONTS.BOLD,
        letterSpacing: 0.5,
    },
    rightSection: {
        alignItems: 'flex-end',
        width: '40%',
    },
    amount: {
        fontSize: RF(14),
        fontFamily: FONTS.BOLD,
        color: COLORS.BLACK,
        marginBottom: RF(4),
    },
    statusBadge: {
        paddingHorizontal: RF(8),
        paddingVertical: RF(2),
        borderRadius: RF(4),
        marginBottom: RF(4),
    },
    statusText: {
        fontSize: RF(9),
        fontFamily: FONTS.BOLD,
        letterSpacing: 0.5,
    },
    dateTime: {
        color: COLORS.GREY,
        fontSize: RF(9),
        fontFamily: FONTS.REGULAR,
    },
    multiplier: {
        color: COLORS.PRIMARY,
        fontSize: RF(11),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(4),
    },
    winAmount: {
        color: COLORS.GREEN,
        fontSize: RF(12),
    },
});
