import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, ActivityIndicator, View, RefreshControl, TouchableOpacity, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import Loader from '../../../shared/components/layout/Loader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import TransactionHistoryItem from '../components/TransactionHistoryItem';
import Seperator from '../../../shared/components/layout/Seperator';
import { fetchTransactions } from '../store/transactionSlice';
import EmptyList from '../../../shared/components/layout/EmptyList';
import { History } from 'lucide-react-native';

const TransactionHistoryScreen = ({ route }) => {
    const dispatch = useDispatch();
    const { transactions, loading, refreshing, loadingMore, pagination } = useSelector((state) => state.transaction);
    const { type: paramType = '', title = 'History' } = route?.params || {};
    const [activeFilter, setActiveFilter] = useState('ALL');

    const insets = useSafeAreaInsets();

    useEffect(() => {
        // Fetch all transactions even if type is passed, to filter locally as requested
        dispatch(fetchTransactions({ page: 1 }));
    }, [dispatch]);

    const onRefresh = useCallback(() => {
        dispatch(fetchTransactions({ page: 1, isRefresh: true }));
    }, [dispatch]);

    const handleLoadMore = useCallback(() => {
        if (!loading && !refreshing && !loadingMore && pagination && pagination.currentPage < pagination.totalPages) {
            dispatch(fetchTransactions({ page: pagination.currentPage + 1 }));
        }
    }, [loading, refreshing, loadingMore, pagination, dispatch]);

    // Local filtering
    const filteredTransactions = useMemo(() => {
        // If type is passed in params (e.g. from Wallet screen), filter by that type
        // The user specifically wants to filter "WITHDRAW" or "DEPOSIT"
        const effectiveFilter = paramType || activeFilter;

        if (!effectiveFilter || effectiveFilter === 'ALL') return transactions;

        // Normalize type matching (e.g. WITHDRAWAL vs WITHDRAW)
        return transactions.filter(t => {
            if (effectiveFilter === 'WITHDRAWAL' || effectiveFilter === 'WITHDRAW') {
                return t.type === 'WITHDRAWAL' || t.type === 'WITHDRAW';
            }
            return t.type === effectiveFilter;
        });
    }, [transactions, activeFilter, paramType]);

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={{ paddingVertical: RF(20) }}>
                <ActivityIndicator color={COLORS.PRIMARY} />
            </View>
        );
    };

    const FilterChips = () => {
        if (paramType) return null; // Hide if specific type passed in params

        const filters = [
            { id: 'ALL', label: 'All' },
            { id: 'WITHDRAWAL', label: 'Withdraw' },
            { id: 'DEPOSIT', label: 'Deposit' },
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
            <CustomHeader title={title} />
            <FilterChips />
            {loading ? (
                <Loader />
            ) : (
                <FlatList
                    data={filteredTransactions}
                    renderItem={({ item, index }) => <TransactionHistoryItem item={item} index={index} />}
                    keyExtractor={item => item?._id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: insets.bottom + RF(20) }
                    ]}
                    ItemSeparatorComponent={<Seperator />}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.2}
                    ListFooterComponent={renderFooter}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.PRIMARY} colors={[COLORS.PRIMARY]} />
                    }
                    ListEmptyComponent={
                        !loading && (
                            <EmptyList
                                message={title ? `No ${title.toLowerCase()} found` : "No transactions found"}
                                icon={History}
                            />
                        )
                    }
                />
            )}
        </MainView>
    );
};

export default TransactionHistoryScreen;

const styles = StyleSheet.create({
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: RF(20),
        paddingVertical: RF(10),
        gap: RF(10),
        backgroundColor: COLORS.SURFACE,
    },
    chip: {
        paddingHorizontal: RF(15),
        paddingVertical: RF(6),
        borderRadius: RF(20),
        backgroundColor: '#25262B',
        borderWidth: 1,
        borderColor: COLORS.BORDER,
    },
    activeChip: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY,
    },
    chipText: {
        color: COLORS.GREY,
        fontSize: RF(12),
        fontFamily: FONTS.MEDIUM,
    },
    activeChipText: {
        color: COLORS.BLACK,
        fontFamily: FONTS.BOLD,
    },
    listContent: {
        paddingHorizontal: RF(20),
        paddingBottom: RF(20),
        backgroundColor: COLORS.SURFACE,
        flexGrow: 1,
    },
});
