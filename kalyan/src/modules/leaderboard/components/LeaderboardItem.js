import React from 'react';
import { StyleSheet, View, Text, Image } from 'react-native';
import { User } from 'lucide-react-native';
import { getImageUrl } from '../../../shared/config/env';
import { useSelector } from 'react-redux';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const LeaderboardItem = ({ item, isTopThree }) => {
    const { user } = useSelector(state => state.profile);

    const getRankColor = () => {
        if (item.rank === 1) return '#F0A71E';
        if (item.rank === 2) return '#FFFFFF';
        if (item.rank === 3) return '#F38131';
        return 'transparent';
    };

    const isYou = item?._id === user?._id || item?.name === 'You';

    return (
        <View style={[
            styles.container,
            isTopThree && { backgroundColor: getRankColor() },
            isYou && styles.youContainer
        ]}>
            <View style={styles.leftSection}>
                <Text style={[styles.rankText, isTopThree && { color: COLORS.BLACK }]}>
                    {item.rank}
                </Text>
                <View style={styles.avatarWrapper}>
                    {item.image ? (
                        <Image source={{ uri: getImageUrl(item.image) }} style={styles.avatar} />
                    ) : (
                        <View style={styles.placeholderAvatar}>
                            <User size={RF(18)} color={COLORS.BLACK} />
                        </View>
                    )}
                </View>
                <Text numberOfLines={1} style={[
                    styles.name,
                    isTopThree && { color: COLORS.BLACK, fontFamily: FONTS.BOLD },
                    isYou && { fontFamily: FONTS.BOLD }
                ]}>
                    {item.name}
                </Text>
            </View>
            <View style={styles.rightSection}>
                <Text style={[styles.points, isTopThree && { color: COLORS.BLACK }]}>
                    {item.points} <Text style={styles.ptsLabel}>pts.</Text>
                </Text>
            </View>
        </View>
    );
};

export default LeaderboardItem;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: RF(12),
        paddingHorizontal: RF(15),
        borderRadius: RF(25),
        marginBottom: RF(10),
    },
    youContainer: {
        backgroundColor: COLORS.BACKGROUND,
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        marginTop: RF(15),
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    trendIcon: {
        width: RF(20),
        alignItems: 'center',
    },
    rankText: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginHorizontal: RF(8),
        width: RF(20),
        textAlign: 'center',
    },
    avatarWrapper: {
        width: RF(36),
        height: RF(36),
        borderRadius: RF(18),
        overflow: 'hidden',
        marginRight: RF(12),
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatar: {
        width: '100%',
        height: '100%',
    },
    placeholderAvatar: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    name: {
        color: COLORS.BLACK,
        fontSize: RF(15),
        fontFamily: FONTS.MEDIUM,
    },
    rightSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    points: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
    ptsLabel: {
        fontSize: RF(10),
        opacity: 0.6,
    }
});
