import React from 'react';
import { StyleSheet, View, Text, Image } from 'react-native';
import { User } from 'lucide-react-native';
import { getImageUrl } from '../../../shared/config/env';
import { COLORS, FONTS, RF, IMAGES } from '../../../shared/constant';

const Podiums = ({ topPlayers = [] }) => {
    // topPlayers order: [Rank 1, Rank 2, Rank 3] from API
    // Visual layout needs: [Rank 2, Rank 1, Rank 3]
    const players = [topPlayers[1], topPlayers[0], topPlayers[2]];

    const PodiumsItem = ({ player, rank }) => {
        if (!player) return <View style={styles.podiumItem} />;

        const isFirst = rank === 1;
        const size = isFirst ? RF(100) : RF(75);
        const borderColor = rank === 1 ? '#F0A71E' : rank === 2 ? '#00B4D8' : '#F38131';

        return (
            <View style={[styles.podiumItem, isFirst && styles.podiumFirst]}>
                <View style={[styles.avatarContainer, { width: size, height: size }]}>
                    <View style={[styles.avatarBorder, { borderColor }]}>
                        {player.image ? (
                            <Image
                                source={{ uri: getImageUrl(player.image) }}
                                style={styles.avatar}
                            />
                        ) : (
                            <User size={size * 0.5} color={COLORS.WHITE} />
                        )}
                        <View style={[styles.rankBadge, { backgroundColor: borderColor }]}>
                            <Text style={styles.rankText}>{rank}</Text>
                        </View>
                    </View>
                    {isFirst && (
                        <View style={styles.crownWrapper}>
                            <Image
                                source={IMAGES.CROWN}
                                style={styles.crownImage}
                                resizeMode="contain"
                            />
                        </View>
                    )}
                </View>
                <Text numberOfLines={1} style={styles.name}>{player.name}</Text>
                <Text style={styles.points}>{player.points} pts</Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <PodiumsItem player={players[0]} rank={2} />
            <PodiumsItem player={players[1]} rank={1} />
            <PodiumsItem player={players[2]} rank={3} />
        </View>
    );
};

export default Podiums;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingVertical: RF(30),
        marginTop: RF(20),
    },
    podiumItem: {
        alignItems: 'center',
        marginHorizontal: RF(10),
    },
    podiumFirst: {
        marginBottom: RF(-15),
    },
    avatarContainer: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarBorder: {
        width: '100%',
        height: '100%',
        borderRadius: RF(100),
        borderWidth: 3,
        padding: 3,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.BACKGROUND,
    },
    avatar: {
        width: '100%',
        height: '100%',
        borderRadius: RF(100),
    },
    rankBadge: {
        position: 'absolute',
        bottom: -RF(10),
        width: RF(24),
        height: RF(24),
        borderRadius: RF(12),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.BACKGROUND,
    },
    rankText: {
        color: COLORS.BLACK,
        fontSize: RF(12),
        fontFamily: FONTS.BOLD,
    },
    crownWrapper: {
        position: 'absolute',
        top: -RF(40),
        width: RF(90),
        height: RF(60),
        zIndex: 10,
    },
    crownImage: {
        width: '100%',
        height: '100%',
    },
    name: {
        color: COLORS.WHITE,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
        marginTop: RF(20),
    },
    points: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(4),
    },
});
