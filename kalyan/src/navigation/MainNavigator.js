import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StyleSheet } from 'react-native'
import ProfileScreen from '../modules/profile/screens/ProfileScreen'
import NotificationScreen from '../modules/notification/screens/NotificationScreen'
import WalletScreen from '../modules/wallet/screens/WalletScreen'
import AddMoneyScreen from '../modules/wallet/screens/AddMoneyScreen'
import TrustopeCheckoutScreen from '../modules/wallet/screens/TrustopeCheckoutScreen'
import WithdrawCashScreen from '../modules/wallet/screens/WithdrawCashScreen'
import UPIBarcodeScreen from '../modules/wallet/screens/UPIBarcodeScreen'
import VerifyPaymentScreen from '../modules/wallet/screens/VerifyPaymentScreen'
import PaymentSuccessScreen from '../modules/wallet/screens/PaymentSuccessScreen'
import HowToPlayScreen from '../modules/howToPlay/screens/HowToPlayScreen'
import CompanyDetailsScreen from '../modules/companyDetails/screens/CompanyDetailsScreen'
import TransactionHistoryScreen from '../modules/history/screens/TransactionHistoryScreen'
import LeaderboardScreen from '../modules/leaderboard/screens/LeaderboardScreen'
import ChartScreen from '../modules/chart/screens/ChartScreen'
import LiveGamesScreen from '../modules/liveGames/screens/LiveGamesScreen'
import GameScreen from '../modules/games/screens/GameScreen'
import GameListScreen from '../modules/games/screens/GameListScreen'
import BankScreen from '../modules/bank/screens/BankScreen'
import AddBankScreen from '../modules/bank/screens/AddBankScreen'
import SupportScreen from '../modules/common/screens/SupportScreen'
import ChatScreen from '../modules/chat/screens/ChatScreen'
import DrawerNavigator from './DrawerNavigator'

const MainNavigator = () => {
    const Stack = createNativeStackNavigator()
    return (
        <Stack.Navigator initialRouteName='BottomTab' screenOptions={{
            headerShown: false,
            animation: 'ios_from_right'
        }}>
            <Stack.Screen name="BottomTab" component={DrawerNavigator} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Notification" component={NotificationScreen} />
            <Stack.Screen name="Wallet" component={WalletScreen} />
            <Stack.Screen name="AddMoney" component={AddMoneyScreen} />
            <Stack.Screen
                name="TrustopeCheckout"
                component={TrustopeCheckoutScreen}
                options={{ contentStyle: { backgroundColor: '#FFFFFF' } }}
            />
            <Stack.Screen name="WithdrawCash" component={WithdrawCashScreen} />
            <Stack.Screen name="UPIBarcode" component={UPIBarcodeScreen} />
            <Stack.Screen name="VerifyPayment" component={VerifyPaymentScreen} />
            <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
            <Stack.Screen name="HowToPlay" component={HowToPlayScreen} />
            <Stack.Screen name="CompanyDetails" component={CompanyDetailsScreen} />
            <Stack.Screen name="TransactionHistory" component={TransactionHistoryScreen} />
            <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
            <Stack.Screen name="Chart" component={ChartScreen} />
            <Stack.Screen name="LiveGames" component={LiveGamesScreen} />
            <Stack.Screen name="GameList" component={GameListScreen} />
            <Stack.Screen name="Game" component={GameScreen} />
            <Stack.Screen name="Bank" component={BankScreen} />
            <Stack.Screen name="AddBank" component={AddBankScreen} />
            <Stack.Screen name="Support" component={SupportScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
        </Stack.Navigator>
    )
}

export default MainNavigator

const styles = StyleSheet.create({})