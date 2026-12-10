import React, { useCallback, useEffect } from 'react';
import { FlatList, StyleSheet, View, RefreshControl, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import Loader from '../../../shared/components/layout/Loader';
import { COLORS, RF } from '../../../shared/constant';
import BankCard from '../components/BankCard';
import { fetchBankAccounts } from '../store/bankSlice';
import EmptyList from '../../../shared/components/layout/EmptyList';
import { Landmark } from 'lucide-react-native';
import AddBankButton from '../components/AddBankButton';
import DeleteConfirmationModal from '../../../shared/components/bottomsheetmodal/DeleteConfirmationModal';
import { deleteBankAccount } from '../store/bankSlice';
import { useToast } from '../../../shared/context/ToastContext';

const BankScreen = ({ navigation, route }) => {
    const dispatch = useDispatch();
    const { bankAccounts, loading, refreshing } = useSelector((state) => state.bank);
    const insets = useSafeAreaInsets();
    const deleteModalRef = React.useRef(null);
    const [selectedAccount, setSelectedAccount] = React.useState(null);
    const { showToast } = useToast();

    const isSelection = route?.params?.isSelection;

    useEffect(() => {
        dispatch(fetchBankAccounts());
    }, [dispatch]);

    const onRefresh = useCallback(() => {
        dispatch(fetchBankAccounts({ isRefresh: true }));
    }, [dispatch]);

    const handleDeletePress = useCallback((item) => {
        setSelectedAccount(item);
        deleteModalRef.current?.present();
    }, []);

    const handleSelect = (item) => {
        if (isSelection && route.params?.onSelect) {
            route.params.onSelect(item);
            navigation.goBack();
        }
    };

    const confirmDelete = async () => {
        if (!selectedAccount) return;
        try {
            const response = await dispatch(deleteBankAccount(selectedAccount._id)).unwrap();
            showToast('success', response?.message || 'Details removed successfully');
        } catch (error) {
            showToast('error', error || 'Failed to remove details');
        } finally {
            deleteModalRef.current?.dismiss();
            setSelectedAccount(null);
        }
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title={isSelection ? "Select Account Details" : "Account Details"} />
            {loading && bankAccounts.length === 0 ? (
                <Loader />
            ) : (
                <FlatList
                    data={bankAccounts}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity
                            disabled={!isSelection}
                            onPress={() => handleSelect(item)}
                            activeOpacity={0.7}
                        >
                            <BankCard
                                item={item}
                                index={index}
                                onDelete={handleDeletePress}
                            />
                        </TouchableOpacity>
                    )}
                    keyExtractor={(item, index) => item?._id || index.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: insets.bottom + RF(90) }
                    ]}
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
                                message="No accounts found"
                                icon={Landmark}
                            />
                        )
                    }
                />
            )}
            <AddBankButton onPress={() => navigation.navigate('AddBank')} />

            <DeleteConfirmationModal
                modalRef={deleteModalRef}
                onDelete={confirmDelete}
                onCancel={() => deleteModalRef.current?.dismiss()}
                loading={loading}
                title={selectedAccount?.type === 'UPI' ? 'Delete UPI Details?' : selectedAccount?.type === 'MOBILE' ? 'Delete Mobile Number Details?' : 'Delete Account Details?'}
            />
        </MainView>
    );
};

export default BankScreen;

const styles = StyleSheet.create({
    listContent: {
        paddingHorizontal: RF(20),
        flexGrow: 1,
    },
});
