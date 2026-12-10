import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, StyleSheet, View, Text, FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import Loader from '../../../shared/components/layout/Loader';
import EmptyList from '../../../shared/components/layout/EmptyList';
import MarketCard from '../../home/components/MarketCard';
import { fetchMarkets } from '../../home/store/homeSlice';
import { fetchGames } from '../../games/store/gameSlice';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { isMarketOpenNow } from '../../../shared/utils/dateUtils';

const LiveGamesScreen = ({ route, navigation }) => {
    const { title } = route.params || { title: 'Live Game' };
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { homeMarkets, disawarMarkets, starlineMarkets, marketsLoading } = useSelector((state) => state.home);
    const [refreshing, setRefreshing] = useState(false);

    const isStarline = title?.toLowerCase() === 'starline';
    const isDisawar = title?.toLowerCase() === 'disawar';

    const loadMarkets = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        }
        try {
            const group = isStarline ? 'starline' : isDisawar ? 'disawar' : 'home';
            await Promise.all([
                dispatch(fetchMarkets(group)).unwrap(),
                dispatch(fetchGames()).unwrap(),
            ]);
        } catch (error) {
            console.log('LiveGames fetch error ---> ', error);
        } finally {
            if (isRefresh) {
                setRefreshing(false);
            }
        }
    }, [dispatch, isStarline, isDisawar]);

    useEffect(() => {
        if (isDisawar || isStarline) {
            loadMarkets();
            // Betting open/closed comes from the server, so re-download it every minute and on app resume.
            const interval = setInterval(() => loadMarkets(), 60000);
            const sub = AppState.addEventListener('change', (state) => state === 'active' && loadMarkets());
            return () => {
                clearInterval(interval);
                sub.remove();
            };
        }
    }, [isDisawar, isStarline, loadMarkets]);

    const displayedMarkets = useMemo(() => {
        const source = isStarline
            ? starlineMarkets
            : isDisawar
                ? disawarMarkets
                : [];

        if (!source?.length) return [];

        const now = new Date();
        return [...source].sort((a, b) => {
            const isAClosed = !isMarketOpenNow(a, now);
            const isBClosed = !isMarketOpenNow(b, now);

            if (isAClosed === isBClosed) {
                return (a?.market_name || '').localeCompare(b?.market_name || '');
            }
            return isAClosed ? 1 : -1;
        });
    }, [disawarMarkets, starlineMarkets, isStarline, isDisawar]);

    const onRefresh = useCallback(() => {
        loadMarkets(true);
    }, [loadMarkets]);

    const renderHeader = () => (
        <View style={styles.headerContent}>
            <Text style={styles.sectionTitle}>
                {isStarline ? 'Starline Markets' : 'Disawar Markets'}
            </Text>
            <Text style={styles.sectionSubtitle}>
                {displayedMarkets.length} market{displayedMarkets.length === 1 ? '' : 's'} available
            </Text>
        </View>
    );

    if (!isDisawar && !isStarline) {
        return (
            <MainView topSafe={true}>
                <CustomHeader title={title} />
                <EmptyList message="No markets available" />
            </MainView>
        );
    }

    return (
        <MainView topSafe={true}>
            <CustomHeader title={title} />

            {marketsLoading && displayedMarkets.length === 0 ? (
                <Loader />
            ) : (
                <FlatList
                    data={displayedMarkets}
                    keyExtractor={(item) => item?._id}
                    renderItem={({ item, index }) => (
                        <MarketCard
                            item={item}
                            index={index}
                            onPress={() => navigation.navigate('GameList', { market: item })}
                        />
                    )}
                    ListHeaderComponent={renderHeader}
                    ListEmptyComponent={
                        <EmptyList
                            message={isStarline ? 'No starline markets available' : 'No disawar markets available'}
                        />
                    }
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: insets.bottom + RF(20) },
                        displayedMarkets.length === 0 && styles.emptyListContent,
                    ]}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={COLORS.PRIMARY}
                            colors={[COLORS.PRIMARY]}
                        />
                    }
                />
            )}
        </MainView>
    );
};

export default LiveGamesScreen;

const styles = StyleSheet.create({
    listContent: {
        paddingHorizontal: RF(15),
        paddingTop: RF(10),
        backgroundColor: COLORS.BACKGROUND,
        flexGrow: 1,
    },
    emptyListContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    headerContent: {
        marginBottom: RF(16),
        paddingTop: RF(8),
    },
    sectionTitle: {
        color: COLORS.BLACK,
        fontSize: RF(20),
        fontFamily: FONTS.MEDIUM,
    },
    sectionSubtitle: {
        color: COLORS.SECONDARY,
        fontSize: RF(13),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(4),
    },
});
