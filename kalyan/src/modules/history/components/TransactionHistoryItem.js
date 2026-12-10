import { Wallet } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { formatAmount } from '../../../shared/utils/amountUtils';
import { dateFormate, timeFormate } from '../../../shared/utils/dateUtils';

const TransactionHistoryItem = ({ item, index }) => {
    const isDeposit = item.type === 'DEPOSIT' || item.type === 'ADMIN_CREDIT';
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
            case 'SUCCESS':
                return { label: 'SUCCESS', color: '#4CAF50', bg: 'rgba(76, 175, 80, 0.1)' };
            case 'PENDING':
                return { label: 'PENDING', color: '#FFB300', bg: 'rgba(255, 179, 0, 0.1)' };
            case 'REJECTED':
            case 'FAILED':
                return { label: 'REJECTED', color: '#F44336', bg: 'rgba(244, 67, 54, 0.1)' };
            default:
                return { label: status || 'UNKNOWN', color: COLORS.GREY, bg: 'rgba(143, 152, 178, 0.1)' };
        }
    };

    const statusObj = getStatusDetails(item.status);

    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <View style={styles.leftSection}>
                <View style={styles.iconCircle}>
                    <Wallet size={RF(20)} color={COLORS.BLACK} />
                </View>
                <View style={styles.details}>
                    <Text numberOfLines={1} style={styles.title}>{item.title}</Text>
                    <Text numberOfLines={2} style={styles.subtitle}>{item.description}</Text>
                </View>
            </View>
            <View style={styles.rightSection}>
                <Text style={[styles.amount, { color: isDeposit ? COLORS.GREEN : COLORS.PRIMARY }]}>
                    {isDeposit ? `+${formatAmount(item.amount)} ₹` : `-${formatAmount(item.amount)} ₹`}
                </Text>

                <View style={[styles.statusBadge, { backgroundColor: statusObj.bg }]}>
                    <Text style={[styles.statusText, { color: statusObj.color }]}>{statusObj.label}</Text>
                </View>

                <Text style={styles.dateTime}>
                    {timeFormate(item.createdAt)} • {dateFormate(item.createdAt, 'DD MMM')}
                </Text>
            </View>
        </Animated.View>
    );
};

export default TransactionHistoryItem;

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(12),
        paddingVertical: RF(15),
        paddingHorizontal: RF(8),
        flexDirection: 'row',
        justifyContent: 'space-between',
        // alignItems: 'center',
        borderWidth: RF(2),
        borderColor: COLORS.GREY_LIGHT,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '60%'
    },
    iconCircle: {
        width: RF(40),
        height: RF(40),
        borderRadius: RF(20),
        backgroundColor: COLORS.PRIMARY,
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
    subtitle: {
        color: COLORS.GREY,
        fontSize: RF(11),
        fontFamily: FONTS.REGULAR,
    },
    rightSection: {
        alignItems: 'flex-end',
        width: '40%',
    },
    amount: {
        fontSize: RF(14),
        fontFamily: FONTS.BOLD,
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
        color: COLORS.SECONDARY,
        fontSize: RF(9),
        fontFamily: FONTS.REGULAR,
    },
});
