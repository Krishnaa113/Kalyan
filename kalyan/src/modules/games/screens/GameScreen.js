import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import Loader from '../../../shared/components/layout/Loader';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { useToast } from '../../../shared/context/ToastContext';
import { placeBet } from '../../matches/store/matchSlice';
import { resolveBetFieldKey, isJodiGame, isHalfSangamGame, isFullSangamGame, validateBetNumberForGame, buildSangamBetPayload, getMarketGroup } from '../utils/betGameUtils';
import { isOpenSessionBettingOpen, isCloseSessionBettingOpen, isJodiBettingOpen } from '../../../shared/utils/dateUtils';
import BetAmountModal from '../components/BetAmountModal';
import JodiGrid from '../components/JodiGrid';
import SangamBetForm from '../components/SangamBetForm';

const GameScreen = ({ route, navigation }) => {
    const { game, market } = route.params || {};
    const dispatch = useDispatch();
    const { loading, placeBetLoading } = useSelector((state) => state.match);
    const { user } = useSelector((state) => state.profile);
    const { data: companyData } = useSelector((state) => state.company);
    const { showToast } = useToast();

    const minBid = Number(companyData?.limits?.minBid || 10);
    const maxBid = Number(companyData?.limits?.maxBid || 0);

    const [selectedNumbers, setSelectedNumbers] = useState({});
    const [sangamSelection, setSangamSelection] = useState(null);
    const [amount, setAmount] = useState('');
    const [isOpen, setIsOpen] = useState(true);

    // Bottom Sheet Ref
    const bottomSheetModalRef = useRef(null);

    const gameName = game?.game_name || game?.name || '';
    const isHalfSangam = isHalfSangamGame(gameName);
    const isFullSangam = isFullSangamGame(gameName);
    const isSangam = isHalfSangam || isFullSangam;
    const isJodi = isJodiGame(gameName);
    const isDisawarMarket =
        String(market?.display_group || market?.displayGroup || '').toLowerCase() === 'disawar';
    // Starline has one result per draw (Open only); Sangam picks open/close in its own form; Disawar jodi is one 2-digit bet.
    const isStarlineMarket = getMarketGroup(market) === 'starline';
    const hideSessionTabs = isSangam || isStarlineMarket || (isJodi && isDisawarMarket);
    // Sangam needs the open result, so it closes with open betting.
    const isSangamClosed = isSangam && !isOpenSessionBettingOpen(market);
    const openTabDisabled = isJodi
        ? !isJodiBettingOpen(market)
        : !isOpenSessionBettingOpen(market);
    const closeTabDisabled = isJodi
        ? !isJodiBettingOpen(market) || market?.open_result_declared || market?.jodi_result_declared
        : !isCloseSessionBettingOpen(market);
    const isJodiClosed = isJodi && (
        isDisawarMarket
            ? !isJodiBettingOpen(market)
            : openTabDisabled && closeTabDisabled
    );

    useEffect(() => {
        if ((isJodi && isDisawarMarket) || isStarlineMarket) {
            setIsOpen(true);
            return;
        }
        if (openTabDisabled && !closeTabDisabled) {
            setIsOpen(false);
        } else if (!openTabDisabled && closeTabDisabled) {
            setIsOpen(true);
        }
    }, [openTabDisabled, closeTabDisabled, isJodi, isDisawarMarket, isStarlineMarket]);

    const handleCloseModal = useCallback(() => {
        bottomSheetModalRef.current?.dismiss();
        setSelectedNumbers({});
        setSangamSelection(null);
        setAmount('');
    }, []);

    // Handle Hardware Back Button
    useEffect(() => {
        const backAction = () => {
            const betNumber = sangamSelection?.displayNumber || Object.keys(selectedNumbers)[0];
            if (betNumber) {
                handleCloseModal();
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction
        );

        return () => backHandler.remove();
    }, [selectedNumbers, sangamSelection, handleCloseModal]);

    const handleNumberPress = (num) => {
        if (isJodi && isDisawarMarket) {
            if (isJodiClosed) {
                showToast('error', 'Jodi betting is closed for this market.');
                return;
            }
        } else if (isOpen && openTabDisabled) {
            showToast(
                'error',
                isJodi
                    ? 'Open Jodi betting is closed for this market.'
                    : 'Open betting is closed — result already declared.',
            );
            return;
        } else if (!isOpen && closeTabDisabled) {
            showToast(
                'error',
                isJodi
                    ? 'Close Jodi betting is closed for this market.'
                    : 'Close betting is closed — result already declared.',
            );
            return;
        }

        // Toggle selection logic
        const isAlreadySelected = !!selectedNumbers[num];

        if (isAlreadySelected) {
            setSelectedNumbers({});
            setAmount('');
        } else {
            setSelectedNumbers({ [num]: true });
            setAmount(''); // Reset amount for new selection
            // Open modal immediately on selection
            bottomSheetModalRef.current?.present();
        }
    };

    const handleSangamConfirm = (selection) => {
        if (isSangamClosed) {
            showToast('error', `${gameName} betting is closed — open result time has passed.`);
            return;
        }
        setSangamSelection(selection);
        setAmount('');
        bottomSheetModalRef.current?.present();
    };


    function getCurrentTime24() {
        const now = new Date();

        let hours = now.getHours();
        let minutes = now.getMinutes();
        let seconds = now.getSeconds();

        // Add leading zero if needed
        hours = String(hours).padStart(2, '0');
        minutes = String(minutes).padStart(2, '0');
        seconds = String(seconds).padStart(2, '0');

        return `${hours}:${minutes}:${seconds}`;
    }


    console.log('market is time ', getCurrentTime24())

    const handlePlaceBet = async () => {
        if (user?.disable) {
            showToast('error', 'Your account is currently disabled. Please contact support.');
            return;
        }
        if (user?.bettingEnabled === false) {
            showToast('error', 'Betting is disabled for your account.');
            return;
        }
        if (companyData?.limits?.globalBetting === false) {
            showToast('error', 'Betting is currently disabled by admin.');
            return;
        }
        if (!amount || isNaN(amount) || Number(amount) < minBid) {
            showToast('error', `Minimum bet amount is ₹${minBid}`);
            return;
        }
        if (maxBid > 0 && Number(amount) > maxBid) {
            showToast('error', `Maximum bet amount is ₹${maxBid}`);
            return;
        }

        const betNumber = sangamSelection?.displayNumber || Object.keys(selectedNumbers)[0];
        const gameKey = isSangam ? null : resolveBetFieldKey(gameName, isOpen || isStarlineMarket);

        if (!isSangam && !gameKey) {
            showToast('error', `Unsupported game type: ${gameName}`);
            return;
        }

        const numberCheck = validateBetNumberForGame(gameName, betNumber);
        if (!numberCheck.valid) {
            showToast('error', numberCheck.message);
            return;
        }

        const payload = {
            marketId: market?._id,
            gameId: game?._id,
            amount: Number(amount),
            time: getCurrentTime24(),
            session: isSangam || isStarlineMarket || isOpen ? 'open' : 'close',
        };

        if (isSangam) {
            const sangamFields = buildSangamBetPayload(
                gameName,
                sangamSelection?.openPart,
                sangamSelection?.closePart
            );
            if (!sangamFields.valid) {
                showToast('error', sangamFields.message);
                return;
            }
            const { valid, ...sangamPayload } = sangamFields;
            Object.assign(payload, sangamPayload);
        } else {
            payload[gameKey] = betNumber;
        }

        console.log('bet payload is ', payload)

        try {
            const response = await dispatch(placeBet(payload)).unwrap();
            if (response?.success) {
                showToast('success', response?.message || 'Bet placed successfully!');
                bottomSheetModalRef.current?.dismiss();
                navigation.goBack();
                // navigation.popToTop();
            }
        } catch (error) {
            showToast('error', error || 'Failed to place bet. Please try again.');
        }
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title={game?.game_name || game?.name || 'Games'} />

            {loading && <Loader />}

            {/* Selection Options: Open / Close (hidden for Half Sangam + Disawar Jodi) */}
            {!hideSessionTabs && (
                <View style={styles.selectionBar}>
                    <TouchableOpacity
                        style={[styles.selectionBtn, isOpen && styles.activeSelectionBtn, openTabDisabled && styles.disabledSelectionBtn]}
                        onPress={() => {
                            if (openTabDisabled) {
                                showToast(
                                    'error',
                                    isJodi
                                        ? 'Open Jodi betting is closed for this market.'
                                        : 'Open betting is closed — result already declared.',
                                );
                                return;
                            }
                            setIsOpen(true);
                        }}
                        activeOpacity={0.7}
                        disabled={openTabDisabled}
                    >
                        <View style={[styles.radioOutline, isOpen && styles.radioActiveOutline]}>
                            {isOpen && <View style={styles.radioInner} />}
                        </View>
                        <Text style={[styles.selectionText, isOpen && styles.activeSelectionText]}>Open</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.selectionBtn, !isOpen && styles.activeSelectionBtn, closeTabDisabled && styles.disabledSelectionBtn]}
                        onPress={() => {
                            if (closeTabDisabled) {
                                showToast(
                                    'error',
                                    isJodi
                                        ? 'Close Jodi betting is closed for this market.'
                                        : 'Close betting is closed — result already declared.',
                                );
                                return;
                            }
                            setIsOpen(false);
                        }}
                        activeOpacity={0.7}
                        disabled={closeTabDisabled}
                    >
                        <View style={[styles.radioOutline, !isOpen && styles.radioActiveOutline]}>
                            {!isOpen && <View style={styles.radioInner} />}
                        </View>
                        <Text style={[styles.selectionText, !isOpen && styles.activeSelectionText]}>Close</Text>
                    </TouchableOpacity>
                </View>
            )}

            {isSangamClosed && (
                <View style={styles.jodiClosedNotice}>
                    <Text style={styles.jodiClosedNoticeText}>
                        {gameName} betting is closed for this market. Open result time has passed.
                    </Text>
                </View>
            )}

            {isJodiClosed && (
                <View style={styles.jodiClosedNotice}>
                    <Text style={styles.jodiClosedNoticeText}>
                        {isDisawarMarket
                            ? 'Jodi betting is closed for this market.'
                            : 'Jodi betting is closed for this market. Open result is already declared.'}
                    </Text>
                </View>
            )}

            {isJodi && !isJodiClosed && !isDisawarMarket && (
                <View style={styles.halfSangamHint}>
                    <Text style={styles.halfSangamHintTitle}>Jodi session</Text>
                    <Text style={styles.halfSangamHintText}>
                        Choose Open Jodi or Close Jodi, then pick your 2-digit number.
                    </Text>
                </View>
            )}

            <View style={[styles.container]}>
                {isSangam ? (
                    <SangamBetForm gameName={gameName} onConfirm={handleSangamConfirm} />
                ) : (
                    <JodiGrid
                        onNumberPress={handleNumberPress}
                        selectedNumbers={selectedNumbers}
                        gameName={gameName}
                    />
                )}
            </View>

            <BetAmountModal
                ref={bottomSheetModalRef}
                selectedNumber={sangamSelection?.displayNumber || Object.keys(selectedNumbers)[0]}
                amount={amount}
                setAmount={setAmount}
                onConfirm={handlePlaceBet}
                placeBetLoading={placeBetLoading}
                minBid={minBid}
                maxBid={maxBid}
            />
        </MainView>
    );
};

export default GameScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND,
    },
    selectionBar: {
        flexDirection: 'row',
        backgroundColor: COLORS.SURFACE,
        padding: RF(10),
        marginHorizontal: RF(15),
        marginTop: RF(10),
        borderRadius: RF(12),
        gap: RF(10),
    },
    jodiClosedNotice: {
        backgroundColor: '#FEF2F2',
        borderColor: '#FECACA',
        borderWidth: 1,
        borderRadius: RF(12),
        padding: RF(12),
        marginHorizontal: RF(15),
        marginTop: RF(10),
    },
    jodiClosedNoticeText: {
        color: '#DC2626',
        fontSize: RF(12),
        fontFamily: FONTS.MEDIUM,
        textAlign: 'center',
        lineHeight: RF(18),
    },
    selectionBtn: {
        flex: 1,
        flexDirection: 'row',
        height: RF(45),
        borderRadius: RF(8),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.BACKGROUND,
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        gap: RF(8),
    },
    activeSelectionBtn: {
        borderColor: COLORS.PRIMARY,
        backgroundColor: COLORS.SURFACE_LIGHT,
    },
    selectionText: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
    activeSelectionText: {
        color: COLORS.PRIMARY,
        fontFamily: FONTS.BOLD,
    },
    disabledSelectionBtn: {
        opacity: 0.45,
    },
    radioOutline: {
        width: RF(18),
        height: RF(18),
        borderRadius: RF(9),
        borderWidth: 2,
        borderColor: COLORS.GREY,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioActiveOutline: {
        borderColor: COLORS.PRIMARY,
    },
    radioInner: {
        width: RF(10),
        height: RF(10),
        borderRadius: RF(5),
        backgroundColor: COLORS.PRIMARY,
    },
    halfSangamHint: {
        backgroundColor: COLORS.WHITE,
        marginHorizontal: RF(15),
        marginTop: RF(10),
        padding: RF(14),
        borderRadius: RF(12),
        borderWidth: 1,
        borderColor: COLORS.PRIMARY_LIGHT,
        borderLeftWidth: RF(4),
        borderLeftColor: COLORS.GREEN,
    },
    halfSangamHintTitle: {
        color: COLORS.PRIMARY,
        fontFamily: FONTS.BOLD,
        fontSize: RF(14),
        marginBottom: RF(4),
    },
    halfSangamHintText: {
        color: COLORS.TEXT_SECONDARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(12),
        lineHeight: RF(18),
    },
});
