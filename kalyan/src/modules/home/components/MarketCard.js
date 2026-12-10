import { XCircle, Zap } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { getMarketBettingCardInfo } from '../../../shared/utils/dateUtils';
import { showToast } from '../../../shared/utils/toastAndroid';

const MarketCard = ({ item, index, onPress }) => {
    const {
        bettingOpen,
        badgeLabel,
        statusLine,
        openDeclareTime,
        closeDeclareTime,
        openBettingCloses,
        closeBettingCloses,
        cutoffMins,
    } = getMarketBettingCardInfo(item);

    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 600,
            delay: index * 80,
            useNativeDriver: true,
        }).start();
    }, [index]);

    const animatedStyle = {
        opacity: animatedValue,
        transform: [
            {
                translateY: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [40, 0],
                }),
            },
        ],
    };

    const handlePress = () => {
        if (!bettingOpen) {
            showToast(statusLine || 'Market is closed for betting today');
        } else {
            onPress && onPress();
        }
    };

    const res1 = item?.open_panna && item.open_panna !== '---' ? item.open_panna : (item?.open_digit || '---');
    const res2 = item?.jodi || `${item?.open_digit ?? ''}${item?.close_digit ?? ''}` || '--';
    const res3 = item?.close_panna && item.close_panna !== '---' ? item.close_panna : (item?.close_digit || '---');
    const showResults = !bettingOpen || item?.result_is_today;
    const resultsLine = showResults ? `${res1}-${res2 || '--'}-${res3}` : '--- -- ---';

    return (
        <Animated.View style={[styles.cardWrapper, animatedStyle]}>
            <TouchableOpacity
                style={[styles.container, bettingOpen ? styles.containerOpen : styles.containerClosed]}
                onPress={handlePress}
                activeOpacity={0.9}
            >
                <View style={[styles.statusBadge, bettingOpen ? styles.statusBadgeOpen : styles.statusBadgeClosed]}>
                    {bettingOpen ? (
                        <Zap size={RF(14)} color={COLORS.WHITE} fill={COLORS.WHITE} />
                    ) : (
                        <XCircle size={RF(14)} color={COLORS.WHITE} />
                    )}
                    <Text style={styles.statusBadgeText}>{badgeLabel}</Text>
                </View>

                <View style={styles.contentRow}>
                    <View style={styles.leftColumn}>
                        <Text numberOfLines={1} style={styles.marketTitle}>{item.market_name}</Text>
                        {Boolean(item.name_hindi) && (
                            <Text numberOfLines={1} style={styles.marketHindiTitle}>{item.name_hindi}</Text>
                        )}
                        <Text style={styles.resultsText}>{resultsLine}</Text>
                        <Text style={[styles.bettingStatusText, bettingOpen ? styles.bettingOpen : styles.bettingClosed]}>
                            {statusLine}
                        </Text>
                    </View>

                    <View style={styles.verticalDivider} />

                    <View style={styles.rightColumn}>
                        <Text style={styles.drawLabel}>Result declare time</Text>
                        <Text style={styles.drawTimeText}>Open result · {openDeclareTime}</Text>
                        <Text style={styles.drawHint}>Betting stops · {openBettingCloses || '--'}</Text>
                        <Text style={[styles.drawTimeText, styles.drawTimeSpaced]}>Close result · {closeDeclareTime}</Text>
                        <Text style={styles.drawHint}>Betting stops · {closeBettingCloses || '--'}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

export default MarketCard;

const styles = StyleSheet.create({
    cardWrapper: {
        marginBottom: RF(12),
        borderRadius: RF(16),
        backgroundColor: 'transparent',
        overflow: 'visible',
    },
    container: {
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(16),
        paddingHorizontal: RF(16),
        paddingVertical: RF(18),
        borderWidth: 1,
        borderColor: '#E2E8F0',
        elevation: 4,
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: RF(8),
        position: 'relative',
        overflow: 'visible',
    },
    containerOpen: {
        borderColor: COLORS.GREEN,
        backgroundColor: COLORS.GREEN_LIGHT,
    },
    containerClosed: {
        borderColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.WHITE,
    },
    statusBadge: {
        position: 'absolute',
        top: RF(-10),
        right: RF(16),
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: RF(10),
        paddingVertical: RF(5),
        borderRadius: RF(20),
        gap: RF(5),
        elevation: 5,
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: RF(4),
    },
    statusBadgeOpen: {
        backgroundColor: COLORS.GREEN,
    },
    statusBadgeClosed: {
        backgroundColor: COLORS.RED,
    },
    statusBadgeText: {
        color: COLORS.WHITE,
        fontSize: RF(10),
        fontFamily: FONTS.BOLD,
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    leftColumn: {
        flex: 1.1,
        alignItems: 'flex-start',
    },
    rightColumn: {
        flex: 0.9,
        alignItems: 'flex-end',
    },
    verticalDivider: {
        width: 1,
        height: '80%',
        backgroundColor: '#E2E8F0',
        marginHorizontal: RF(10),
    },
    marketTitle: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(2),
    },
    marketHindiTitle: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(11.5),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(4),
    },
    resultsText: {
        color: COLORS.PRIMARY,
        fontSize: RF(20),
        fontFamily: FONTS.BOLD,
        letterSpacing: 0.5,
        marginBottom: RF(6),
    },
    bettingStatusText: {
        fontSize: RF(11),
        fontFamily: FONTS.MEDIUM,
        lineHeight: RF(16),
    },
    bettingOpen: {
        color: COLORS.GREEN_DARK,
    },
    bettingClosed: {
        color: COLORS.RED,
    },
    drawLabel: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(11),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(4),
    },
    drawTimeText: {
        color: '#666666',
        fontSize: RF(11),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(2),
    },
    drawTimeSpaced: {
        marginTop: RF(6),
    },
    drawHint: {
        color: '#94A3B8',
        fontSize: RF(9),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(4),
        fontStyle: 'italic',
    },
});
