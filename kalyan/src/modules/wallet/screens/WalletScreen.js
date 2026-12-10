import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import BalanceCard from '../components/BalanceCard';
import StatCard from '../components/StatCard';

const WalletScreen = ({ navigation }) => {

    const { wallet } = useSelector(state => state.wallet)
    // console.log('wallet data', wallet)

    const insets = useSafeAreaInsets();

    function handleAdd() {
        navigation.navigate('AddMoney');
    }

    function handleWithdraw() {
        navigation.navigate('WithdrawCash');
    }

    function handleDepositHistory() {
        navigation.navigate('TransactionHistory', { type: 'DEPOSIT', title: 'Deposit History' });
    }

    function handleWithdrawHistory() {
        navigation.navigate('TransactionHistory', { type: 'WITHDRAWAL', title: 'Withdraw History' });
    }

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Wallet" />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + RF(20) }]}
            >
                {/* Main Winning Balance Card */}
                <BalanceCard title="Winning Balance" value={wallet?.winningBalance} showBadge={true} />

                {/* Exchange Button */}
                {/* <TouchableOpacity style={styles.exchangeButton} activeOpacity={0.8}>
                    <Text style={styles.exchangeText}>Exchange Winning Value</Text>
                </TouchableOpacity> */}

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <StatCard value={wallet?.depositBalance} label="Deposit" />
                    <StatCard value={wallet?.bonusBalance} label="Bonus" />
                    <StatCard value={wallet?.commissionBalance} label="Commission" />
                </View>

                {/* Action Buttons Row */}
                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleAdd}
                        style={styles.actionButtonContainer}
                    >
                        <LinearGradient
                            colors={['#FFEFC2', '#F0A71E']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradientButton}
                        >
                            <Text style={styles.buttonTextBlack}>ADD</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleWithdraw}
                        style={[styles.actionButtonContainer, styles.darkButton]}
                    >
                        <Text style={styles.buttonTextWhite}>WITHDRAW</Text>
                    </TouchableOpacity>
                </View>

                {/* History Buttons Row */}
                <View style={styles.historyRow}>
                    <TouchableOpacity
                        style={styles.historyButton}
                        activeOpacity={0.8}
                        onPress={handleDepositHistory}
                    >
                        <Text style={styles.historyText}>Deposit History</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.historyButton}
                        activeOpacity={0.8}
                        onPress={handleWithdrawHistory}
                    >
                        <Text style={styles.historyText}>Withdraw History</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </MainView>
    );
};

export default WalletScreen;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: RF(20),
        paddingBottom: RF(30),
    },
    exchangeButton: {
        backgroundColor: COLORS.SURFACE,
        height: RF(55),
        borderRadius: RF(10),
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: RF(20),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    exchangeText: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: RF(20),
    },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: RF(30),
    },
    actionButtonContainer: {
        width: '48%',
    },
    gradientButton: {
        height: RF(55),
        borderRadius: RF(30),
        justifyContent: 'center',
        alignItems: 'center',
    },
    darkButton: {
        height: RF(55),
        borderRadius: RF(30),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.SURFACE,
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    buttonTextBlack: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    buttonTextWhite: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    historyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: RF(20),
    },
    historyButton: {
        backgroundColor: COLORS.SURFACE,
        height: RF(55),
        width: '48%',
        borderRadius: RF(30),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    historyText: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
});
