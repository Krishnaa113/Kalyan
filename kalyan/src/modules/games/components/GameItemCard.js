import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Dices, Spade, Layers, LayoutGrid, Coins, CircleDot, CreditCard, Trophy, Sparkles } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { isJodiGame, isPannaOrSangamGame, isSingleDigitGame } from '../utils/betGameUtils';

const GameItemCard = ({ item, index, onPress }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(animatedValue, {
            toValue: 1,
            useNativeDriver: true,
            delay: index * 100,
            friction: 8,
            tension: 40,
        }).start();
    }, [index]);

    const animatedStyle = {
        opacity: animatedValue,
        transform: [
            {
                scale: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.85, 1],
                }),
            },
            {
                translateY: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                }),
            },
        ],
    };

    const renderIcon = () => {
        const name = item?.name || '';
        const iconSize = RF(38);
        const iconColor = COLORS.PRIMARY;

        let IconComponent = CreditCard;

        if (isSingleDigitGame(name)) {
            IconComponent = CircleDot;
        } else if (isJodiGame(name)) {
            IconComponent = Dices;
        } else if (name.toLowerCase().includes('single') && isPannaOrSangamGame(name)) {
            IconComponent = Spade;
        } else if (name.toLowerCase().includes('double')) {
            IconComponent = Layers;
        } else if (name.toLowerCase().includes('triple')) {
            IconComponent = LayoutGrid;
        } else if (name.toLowerCase().includes('half') && name.toLowerCase().includes('sangam')) {
            IconComponent = Sparkles;
        } else if (name.toLowerCase().includes('full') && name.toLowerCase().includes('sangam')) {
            IconComponent = Trophy;
        } else if (name.toLowerCase().includes('coins')) {
            IconComponent = Coins;
        }

        return (
            <View style={styles.iconCircle}>
                <IconComponent size={iconSize} color={iconColor} strokeWidth={1.5} />
            </View>
        );
    };

    return (
        <Animated.View style={[styles.cardWrapper, animatedStyle]}>
            <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
                <View style={styles.innerContainer}>
                    {renderIcon()}

                    <LinearGradient
                        colors={[COLORS.GRADIENT_START, COLORS.GRADIENT_END]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.ribbonMain}
                    >
                        <Text numberOfLines={1} style={styles.gameName}>
                            {item.name}
                        </Text>
                    </LinearGradient>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

export default GameItemCard;

const styles = StyleSheet.create({
    cardWrapper: {
        maxWidth: '48%',
        flex: 1,
        margin: RF(8),
    },
    card: {
        aspectRatio: 0.85,
        borderRadius: RF(16),
        backgroundColor: COLORS.WHITE,
        elevation: 6,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        overflow: 'hidden',
    },
    innerContainer: {
        flex: 1,
        borderRadius: RF(16),
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: RF(20),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.WHITE,
    },
    iconCircle: {
        width: RF(72),
        height: RF(72),
        borderRadius: RF(36),
        backgroundColor: COLORS.SURFACE_LIGHT,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: RF(14),
        borderWidth: 2,
        borderColor: COLORS.PRIMARY_LIGHT,
    },
    ribbonMain: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingVertical: RF(10),
        alignItems: 'center',
    },
    gameName: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
        fontSize: RF(11),
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        textAlign: 'center',
    },
});
