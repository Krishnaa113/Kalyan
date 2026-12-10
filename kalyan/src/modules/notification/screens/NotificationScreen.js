import React, { useCallback, useEffect } from 'react';
import { StyleSheet, FlatList, RefreshControl, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import Loader from '../../../shared/components/layout/Loader';
import EmptyList from '../../../shared/components/layout/EmptyList';
import { COLORS, RF } from '../../../shared/constant';
import NotificationCard from '../components/NotificationCard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchNotifications, markNotificationsSeen } from '../store/notificationSlice';

const NotificationScreen = () => {
    const safeAreaInsets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { notifications, loading, refreshing } = useSelector((state) => state.notification);

    async function fetchData(params = {}) {
        try {
            await dispatch(fetchNotifications(params))?.unwrap();
        } catch (error) {
            console.log('Notification fetchData error ---> ', error);
        }
    }

    useEffect(() => {
        fetchData();
        dispatch(markNotificationsSeen());
    }, []);

    const onRefresh = useCallback(() => {
        fetchData({ isRefresh: true });
    }, [dispatch]);

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Notification" />

            {loading && notifications.length === 0 ? (
                <Loader />
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={({ item, index }) => <NotificationCard item={item} index={index} />}
                    keyExtractor={item => item?._id}
                    contentContainerStyle={[styles.listContent, { paddingBottom: safeAreaInsets.bottom + RF(20) }]}
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={<View style={styles.seperator} />}
                    ListEmptyComponent={<EmptyList message="No notifications yet" />}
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

export default NotificationScreen;

const styles = StyleSheet.create({
    listContent: {
        flexGrow: 1,
        paddingHorizontal: RF(15),
        paddingVertical: RF(20),
        backgroundColor: COLORS.SURFACE,
    },
    seperator: {
        height: RF(10),
    }
});
