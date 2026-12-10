import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, ActivityIndicator, View, RefreshControl, TouchableOpacity, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import Loader from '../../../shared/components/layout/Loader';
import EmptyList from '../../../shared/components/layout/EmptyList';
import { Trophy } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { fetchBetHistory } from '../store/matchSlice';
import BetHistoryItem from '../components/BetHistoryItem';

const MyMatchesScreen = ({ route }) => {
    const dispatch = useDispatch();
    const { betHistory, loading, refreshing, loadingMore, pagination } = useSelector((state) => state.match);
    const { defaultFilter = '' } = route?.params || {};
    const [activeFilter, setActiveFilter] = useState(defaultFilter);
    console.log(betHistory)
    const insets = useSafeAreaInsets();

    const loadData = useCallback((page = 1, isRefresh = false) => {
        dispatch(fetchBetHistory({
            page,
            status: activeFilter === 'ALL' ? '' : activeFilter,
            isRefresh
        }));
    }, [dispatch, activeFilter]);

    useEffect(() => {
        loadData(1);
    }, [loadData]);

    const onRefresh = useCallback(() => {
        loadData(1, true);
    }, [loadData]);

    const handleLoadMore = useCallback(() => {
        if (!loading && !refreshing && !loadingMore && pagination && pagination.currentPage < pagination.totalPages) {
            loadData(pagination.currentPage + 1);
        }
    }, [loading, refreshing, loadingMore, pagination, loadData]);

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={{ paddingVertical: RF(20) }}>
                <ActivityIndicator color={COLORS.PRIMARY} />
            </View>
        );
    };

    const FilterChips = () => {
        const filters = [
            { id: '', label: 'All' },
            { id: 'PENDING', label: 'Live Matches' },
            { id: 'WIN', label: 'Win' },
            { id: 'LOSS', label: 'Loss' },
            { id: 'REFUND', label: 'Refund' },
        ];

        return (
            <View style={styles.filterContainer}>
                {filters.map((f) => {
                    const isActive = activeFilter === f.id;
                    return (
                        <TouchableOpacity
                            key={f.id}
                            style={[styles.chip, isActive && styles.activeChip]}
                            onPress={() => setActiveFilter(f.id)}
                            activeOpacity={0.7}
                        >
                            <Text style={[styles.chipText, isActive && styles.activeChipText]}>
                                {f.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        );
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title="My Matches" />
            <FilterChips />

            {loading ? (
                <Loader />
            ) : (
                <FlatList
                    data={betHistory}
                    renderItem={({ item, index }) => <BetHistoryItem item={item} index={index} />}
                    keyExtractor={item => item?._id || Math.random().toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: insets.bottom + RF(20) }
                    ]}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={COLORS.PRIMARY}
                            colors={[COLORS.PRIMARY]}
                        />
                    }
                    ListEmptyComponent={
                        !loading && (
                            <EmptyList
                                message={`No ${activeFilter.toLowerCase()} matches found`}
                                icon={Trophy}
                            />
                        )
                    }
                />
            )}
        </MainView>
    );
};

export default MyMatchesScreen;

const styles = StyleSheet.create({
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: RF(15),
        paddingVertical: RF(12),
        gap: RF(8),
        backgroundColor: COLORS.WHITE,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GREY_LIGHT,
    },
    chip: {
        paddingHorizontal: RF(12),
        paddingVertical: RF(6),
        borderRadius: RF(20),
        backgroundColor: COLORS.SURFACE_LIGHT,
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    activeChip: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY,
    },
    chipText: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(11),
        fontFamily: FONTS.MEDIUM,
    },
    activeChipText: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
    },
    listContent: {
        paddingHorizontal: RF(15),
        paddingTop: RF(5),
        paddingBottom: RF(20),
        backgroundColor: COLORS.BACKGROUND,
        flexGrow: 1,
    },
});
