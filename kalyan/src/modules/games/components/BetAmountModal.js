import React, { forwardRef, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import {
    BottomSheetModal,
    BottomSheetView,
    BottomSheetTextInput,
    BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const BetAmountModal = forwardRef(({ selectedNumber, amount, setAmount, onConfirm, placeBetLoading, minBid = 10, maxBid = 0 }, ref) => {
    const snapPoints = useMemo(() => ['40%'], []);

    const renderBackdrop = useCallback(
        (props) => (
            <BottomSheetBackdrop
                {...props}
                disappearsOnIndex={-1}
                appearsOnIndex={0}
                opacity={0.4}
            />
        ),
        [],
    );

    return (
        <BottomSheetModal
            ref={ref}
            index={0}
            snapPoints={snapPoints}
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.modalBackground}
            handleIndicatorStyle={{ backgroundColor: COLORS.PRIMARY, width: RF(40) }}
        >
            <BottomSheetView style={styles.modalContent}>
                <Text style={styles.modalTitle}>Enter Bid Amount</Text>
                <Text style={styles.selectedNumberText}>
                    Selected Number:{' '}
                    <Text style={styles.selectedNumberValue}>{selectedNumber || '--'}</Text>
                </Text>
                <Text style={{ color: COLORS.TEXT_TERTIARY, fontSize: RF(11), fontFamily: FONTS.REGULAR, marginBottom: RF(8) }}>
                    Min Bet: ₹{minBid}{maxBid > 0 ? `  •  Max Bet: ₹${maxBid}` : ''}
                </Text>

                <View style={styles.inputWrapper}>
                    <Text style={styles.currencyPrefix}>₹</Text>
                    <BottomSheetTextInput
                        style={styles.input}
                        placeholder="0"
                        placeholderTextColor={COLORS.TEXT_TERTIARY}
                        value={amount}
                        onChangeText={(text) => {
                            const cleaned = text.replace(/[^0-9]/g, '');
                            setAmount(cleaned);
                        }}
                        keyboardType="number-pad"
                        autoFocus={true}
                    />
                </View>

                <TouchableOpacity
                    onPress={onConfirm}
                    activeOpacity={0.8}
                    style={[styles.confirmBtnContainer, placeBetLoading && { opacity: 0.7 }]}
                    disabled={placeBetLoading}
                >
                    <LinearGradient
                        colors={[COLORS.GRADIENT_GREEN_START, COLORS.GRADIENT_GREEN_END]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.confirmButton}
                    >
                        {placeBetLoading ? (
                            <ActivityIndicator color={COLORS.WHITE} />
                        ) : (
                            <Text style={styles.confirmText}>Confirm & Place Bet</Text>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </BottomSheetView>
        </BottomSheetModal>
    );
});

export default BetAmountModal;

const styles = StyleSheet.create({
    modalBackground: {
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: RF(24),
        borderTopRightRadius: RF(24),
    },
    modalContent: {
        flex: 1,
        padding: RF(24),
        alignItems: 'center',
    },
    modalTitle: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(20),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(10),
    },
    selectedNumberText: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(20),
    },
    selectedNumberValue: {
        color: COLORS.PRIMARY,
        fontFamily: FONTS.BOLD,
    },
    inputWrapper: {
        backgroundColor: COLORS.SURFACE_LIGHT,
        width: '100%',
        height: RF(60),
        borderRadius: RF(16),
        paddingHorizontal: RF(20),
        borderWidth: 1.5,
        borderColor: COLORS.PRIMARY_LIGHT,
        marginBottom: RF(30),
        flexDirection: 'row',
        alignItems: 'center',
    },
    currencyPrefix: {
        color: COLORS.PRIMARY,
        fontSize: RF(22),
        fontFamily: FONTS.BOLD,
        marginRight: RF(8),
    },
    input: {
        flex: 1,
        color: COLORS.TEXT_PRIMARY,
        fontSize: RF(22),
        fontFamily: FONTS.BOLD,
    },
    confirmBtnContainer: {
        width: '100%',
    },
    confirmButton: {
        borderRadius: RF(16),
        height: RF(55),
        justifyContent: 'center',
        alignItems: 'center',
    },
    confirmText: {
        color: COLORS.WHITE,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
    },
});
