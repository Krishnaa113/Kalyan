import React, { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import CustomBackdrop from './CustomBackdrop';
import { COLORS, FONTS, RF } from '../../constant';
import PrimaryButton from '../button/PrimaryButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DeleteConfirmationModal = ({
    modalRef,
    onDelete,
    onCancel,
    loading = false,
    title = "Delete Bank Details?",
    message = "Are you sure you want to remove this bank account? This action cannot be undone."
}) => {

    const renderBackdrop = useCallback(
        (props) => <CustomBackdrop {...props} pressBehavior="close" />,
        []
    );

    const safeAreaInsets = useSafeAreaInsets();

    return (
        <BottomSheetModal
            ref={modalRef}
            backdropComponent={renderBackdrop}
            enablePanDownToClose={!loading}
            backgroundStyle={styles.background}
            handleIndicatorStyle={styles.indicator}
            enableOverDrag={false}
        >
            <BottomSheetView style={[styles.contentContainer, { paddingBottom: safeAreaInsets.bottom + RF(20) }]}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{message}</Text>

                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={[styles.cancelButton, loading && { opacity: 0.5 }]}
                        onPress={onCancel}
                        activeOpacity={0.7}
                        disabled={loading}
                    >
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>

                    <PrimaryButton
                        title="Delete"
                        onPress={onDelete}
                        loading={loading}
                        containerStyle={styles.deleteButton}
                        height={RF(48)}
                        gradientColors={[COLORS.RED, COLORS.RED]}
                    />
                </View>
            </BottomSheetView>
        </BottomSheetModal>
    );
};

export default DeleteConfirmationModal;

const styles = StyleSheet.create({
    background: {
        backgroundColor: COLORS.SURFACE,
    },
    indicator: {
        backgroundColor: COLORS.GREY,
    },
    contentContainer: {
        padding: RF(20),
        alignItems: 'center',
    },
    title: {
        color: COLORS.WHITE,
        fontSize: RF(20),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(10),
    },
    subtitle: {
        color: COLORS.GREY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        textAlign: 'center',
        marginBottom: RF(25),
        lineHeight: RF(20),
    },
    buttonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(15),
    },
    cancelButton: {
        flex: 1,
        height: RF(48),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: RF(24),
        borderWidth: 1,
        borderColor: COLORS.BORDER,
    },
    cancelText: {
        color: COLORS.WHITE,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    deleteButton: {
        flex: 1,
    },
});
