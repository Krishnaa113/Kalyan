import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Animated } from 'react-native';
import { Crown, Trophy, Frown } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const MatchCard = ({ item, index, type = 'completed' }) => {
    const isLive = type === 'live';
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 600,
            delay: (index || 0) * 100,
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
        <Animated.View style={[styles.card, isLive && styles.liveCard, animatedStyle]}>
            <View style={styles.leftIndicator} />

            <View style={styles.content}>
                {/* Game Icon */}
                <View style={[styles.iconContainer, isLive && styles.liveIconContainer]}>
                    <Crown size={isLive ? RF(40) : RF(24)} color={COLORS.WHITE} />
                </View>

                {/* Match Details */}
                <View style={styles.detailsContainer}>
                    <Text style={[styles.title, isLive && styles.liveTitle]}>{item.name}</Text>
                    <Text style={styles.subtitle}>{item.playersCount} people are playing</Text>

                    {/* Status Badge */}
                    <View style={[styles.badge, isLive ? styles.liveBadge : styles.completedBadge]}>
                        <Text style={styles.badgeText}>{isLive ? 'Live' : (item.status || 'Close')}</Text>
                    </View>
                </View>

                {/* Result Icon (Only for completed matches) */}
                {!isLive && (
                    <View style={styles.resultContainer}>
                        {item.isWin ? (
                            <Trophy size={RF(28)} color={COLORS.PRIMARY} fill={COLORS.PRIMARY} />
                        ) : (
                            <Frown size={RF(28)} color={COLORS.GREY} />
                        )}
                    </View>
                )}
            </View>
        </Animated.View>
    );
};

export default MatchCard;

const styles = StyleSheet.create({
    card: {
        width: '100%',
        backgroundColor: 'rgba(28, 29, 33, 0.8)',
        borderRadius: RF(10),
        borderWidth: 1,
        borderColor: 'rgba(240, 167, 30, 0.3)',
        overflow: 'hidden',
    },
    liveCard: {
        height: RF(130),
        marginBottom: RF(25),
    },
    leftIndicator: {
        position: 'absolute',
        left: 0,
        top: '10%',
        bottom: '10%',
        width: RF(3),
        backgroundColor: COLORS.PRIMARY,
        borderTopRightRadius: RF(4),
        borderBottomRightRadius: RF(4),
    },
    content: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: RF(15),
        paddingVertical: RF(8),
    },
    iconContainer: {
        width: RF(50),
        height: RF(50),
        backgroundColor: COLORS.PRIMARY,
        borderRadius: RF(8),
        justifyContent: 'center',
        alignItems: 'center',
    },
    liveIconContainer: {
        width: RF(90),
        height: RF(90),
    },
    detailsContainer: {
        flex: 1,
        marginLeft: RF(15),
    },
    title: {
        color: COLORS.WHITE,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(-6),
    },
    liveTitle: {
        fontSize: RF(22),
    },
    subtitle: {
        color: COLORS.GREY || '#8F98B2',
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(2),
    },
    badge: {
        height: RF(22),
        borderRadius: RF(4),
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: RF(2),
        width: RF(120),
    },
    liveBadge: {
        backgroundColor: '#4CAF50', // Green for Live
    },
    completedBadge: {
        backgroundColor: '#D32F2F', // Red for Close
    },
    badgeText: {
        color: COLORS.WHITE,
        fontSize: RF(11),
        fontFamily: FONTS.MEDIUM,
    },
    resultContainer: {
        width: RF(50),
        height: RF(50),
        backgroundColor: COLORS.BLACK,
        borderRadius: RF(8),
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: RF(10),
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
});
