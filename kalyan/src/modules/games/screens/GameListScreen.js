import React, { useEffect, useMemo } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import Loader from '../../../shared/components/layout/Loader';
import EmptyList from '../../../shared/components/layout/EmptyList';
import { COLORS, RF } from '../../../shared/constant';
import GameItemCard from '../components/GameItemCard';
import { fetchGames } from '../store/gameSlice';
import { isGameAllowedForMarket } from '../utils/betGameUtils';

const GameListScreen = ({ route, navigation }) => {
    const { market } = route.params || {};
    const dispatch = useDispatch();
    const { games, loading } = useSelector((state) => state.game);

    useEffect(() => {
        if (!games || games.length === 0) {
            dispatch(fetchGames());
        }
    }, [dispatch, games?.length]);

    const filteredGames = useMemo(() => {
        if (!games?.length) return [];

        // Gali/Disawar and Starline offer only the games on their admin Game Rates page.
        const groupGames = games.filter((game) => isGameAllowedForMarket(market, game?.game_name || game?.name));
        if (groupGames.length !== games.length) return groupGames;

        const allowed = market?.games_allowed;
        // If the market has a valid allow-list, filter by it; otherwise show all games.
        if (Array.isArray(allowed) && allowed.length > 0) {
            const allowedIds = allowed.map((id) => String(id));
            const matched = games.filter((game) => allowedIds.includes(String(game?._id)));
            return matched.length > 0 ? matched : games;
        }

        return games;
    }, [games, market]);

    const renderItem = ({ item, index }) => (
        <GameItemCard
            item={item}
            index={index}
            onPress={() => navigation.navigate('Game', { market, game: item })}
        />
    );

    return (
        <MainView topSafe={true}>
            <CustomHeader title={market?.market_name || 'Market Games'} />
            {loading && filteredGames.length === 0 ? (
                <Loader />
            ) : (
                <FlatList
                    data={filteredGames}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    numColumns={2}
                    contentContainerStyle={[
                        styles.listContent,
                        filteredGames.length === 0 && styles.emptyListContent,
                    ]}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={<EmptyList message="No games available for this market" />}
                />
            )}
        </MainView>
    );
};

export default GameListScreen;

const styles = StyleSheet.create({
    listContent: {
        padding: RF(10),
        backgroundColor: COLORS.BACKGROUND,
        flexGrow: 1,
    },
    emptyListContent: {
        justifyContent: 'center',
    },
});
