import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { Play } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, RF, IMAGES } from '../../../shared/constant';

const LiveGameListItem = ({ item }) => {
    const navigation = useNavigation();
    return (
        <TouchableOpacity
            style={styles.cardContainer}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('Game', { gameName: item.name })}
        >
            <View style={styles.leftDecorator} />

            <View style={styles.contentRow}>
                <View style={styles.iconContainer}>
                    <LinearGradient
                        colors={[COLORS.GRADIENT_START, COLORS.GRADIENT_END]}
                        style={styles.iconBackground}
                    >
                        <Image
                            source={IMAGES.CROWN}
                            style={styles.crownImage}
                            resizeMode="contain"
                        />
                    </LinearGradient>
                </View>

                <View style={styles.infoContainer}>
                    <Text style={styles.gameName}>{item.name || 'Gaziabad'}</Text>
                    <Text style={styles.playerCount}>{item.players || '3444'} people are playing</Text>

                    <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>{item.status || 'Open'}</Text>
                    </View>
                </View>

                <View style={styles.playButtonContainer}>
                    <LinearGradient
                        colors={[COLORS.GRADIENT_GREEN_START, COLORS.GRADIENT_GREEN_END]}
                        style={styles.playIconButton}
                    >
                        <Play size={RF(22)} color={COLORS.WHITE} fill={COLORS.WHITE} />
                    </LinearGradient>
                    <Text style={styles.playLabel}>Play</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default LiveGameListItem;

const styles = StyleSheet.create({
    cardContainer: {
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(16),
        marginVertical: RF(8),
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        flexDirection: 'row',
        elevation: 4,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    leftDecorator: {
        position: 'absolute',
        left: 0,
        top: '15%',
        bottom: '15%',
        width: RF(4),
        backgroundColor: COLORS.PRIMARY,
        borderTopRightRadius: RF(4),
        borderBottomRightRadius: RF(4),
    },
    contentRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: RF(15),
    },
    iconContainer: {
        marginRight: RF(12),
    },
    iconBackground: {
        width: RF(65),
        height: RF(65),
        borderRadius: RF(12),
        justifyContent: 'center',
        alignItems: 'center',
    },
    crownImage: {
        width: RF(45),
        height: RF(45),
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    gameName: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(18),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(2),
    },
    playerCount: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(6),
    },
    statusBadge: {
        backgroundColor: COLORS.GREEN_LIGHT,
        paddingHorizontal: RF(12),
        paddingVertical: RF(3),
        borderRadius: RF(12),
        alignSelf: 'flex-start',
    },
    statusText: {
        color: COLORS.GREEN_DARK,
        fontSize: RF(12),
        fontFamily: FONTS.BOLD,
    },
    playButtonContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: RF(10),
    },
    playIconButton: {
        width: RF(50),
        height: RF(45),
        borderRadius: RF(12),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: RF(4),
    },
    playLabel: {
        color: COLORS.GREEN_DARK,
        fontSize: RF(12),
        fontFamily: FONTS.BOLD,
    },
});
