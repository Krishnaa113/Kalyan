import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList } from 'react-native';
import { Share2, ChevronRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import Loader from '../../../shared/components/layout/Loader';
import EmptyList from '../../../shared/components/layout/EmptyList';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { shareAppLink } from '../../../shared/services/share/shareFileService';
import { PLAY_STORE_URL } from '../../../shared/constant/appConfig';
import { fetchLeaderboard } from '../store/leaderboardSlice';

// Leaderboard Components
import Podiums from '../components/Podiums';
import LeaderboardItem from '../components/LeaderboardItem';

const LeaderboardScreen = () => {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const [activeTab, setActiveTab] = useState('Today');

    const { leaderboard, loading } = useSelector((state) => state.leaderboard);
    const { user } = useSelector((state) => state.profile);
    const { data: companyData } = useSelector(state => state.company);

    const tabs = [
        { label: 'Today', value: 'today' },
        { label: 'Week', value: 'week' },
        { label: 'Month', value: 'month' }
    ];

    useEffect(() => {
        const period = tabs.find(t => t.label === activeTab)?.value || 'today';
        dispatch(fetchLeaderboard(period));
    }, [activeTab]);

    const onShare = () => {
        shareAppLink({
            downloadLink: companyData?.downloadLink || PLAY_STORE_URL,
            referralCode: user?.referralCode || '',
        });
    };

    // Correctly split leaderboard into Top 3 and others
    const topThree = leaderboard.slice(0, 3);
    const rankingData = leaderboard.slice(3);

    const userRank = {
        _id: user?._id,
        rank: user?.rank || '?',
        name: user?.name || 'You',
        points: user?.points || 0,
        image: user?.image
    };

    const renderHeader = () => (
        <View>
            {/* Tabs Filter */}
            <View style={styles.tabContainer}>
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab.label}
                        onPress={() => setActiveTab(tab.label)}
                        style={[styles.tab, activeTab === tab.label && styles.activeTab]}
                    >
                        <Text style={[styles.tabText, activeTab === tab.label && styles.activeTabText]}>
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Podiums for Top 3 */}
            {topThree.length > 0 && <Podiums topPlayers={topThree} />}
        </View>
    );

    const renderFooter = () => {
        if (leaderboard.length === 0) return null;
        return (
            <View style={styles.footer}>
                <LeaderboardItem item={userRank} />
                {/* <TouchableOpacity style={styles.viewAllButton} activeOpacity={0.7}>
                    <Text style={styles.viewAllText}>View All</Text>
                    <ChevronRight size={RF(18)} color={COLORS.WHITE} />
                </TouchableOpacity> */}
            </View>
        );
    };

    return (
        <MainView topSafe={true}>
            <View style={styles.header}>
                <View style={styles.backBtn}>
                    <CustomHeader title="Leaderboard" />
                </View>
                <TouchableOpacity onPress={onShare} style={styles.shareBtn}>
                    <Share2 size={RF(24)} color={COLORS.BLACK} />
                </TouchableOpacity>
            </View>

            {loading && leaderboard.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <Loader />
                </View>
            ) : (
                <FlatList
                    data={rankingData}
                    keyExtractor={(item) => item?._id || item?.id || Math.random().toString()}
                    renderItem={({ item }) => (
                        <LeaderboardItem
                            item={item}
                            isTopThree={false}
                        />
                    )}
                    ListHeaderComponent={renderHeader}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={!loading && rankingData.length === 0 && topThree.length === 0 && (
                        <EmptyList message="No records found" />
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: insets.bottom + RF(20) }
                    ]}
                />
            )}
        </MainView>
    );
};

export default LeaderboardScreen;

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingRight: RF(20),
    },
    backBtn: {
        flex: 1,
    },
    shareBtn: {
        padding: RF(10),
    },
    listContent: {
        flexGrow: 1,
        paddingHorizontal: RF(20),
        paddingBottom: RF(20),
        backgroundColor: COLORS.SURFACE,
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#24252B',
        borderRadius: RF(30),
        padding: RF(4),
        marginTop: RF(20),
        width: '100%',
        justifyContent: 'space-between',
    },
    tab: {
        flex: 1,
        paddingVertical: RF(12),
        alignItems: 'center',
        borderRadius: RF(25),
    },
    activeTab: {
        backgroundColor: '#3D3E44',
    },
    tabText: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    activeTabText: {
        color: COLORS.WHITE,
    },
    footer: {
        marginTop: RF(10),
        paddingBottom: RF(20),
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: RF(20),
    },
    viewAllText: {
        color: COLORS.WHITE,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
        marginRight: RF(5),
    }
});
