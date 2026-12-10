import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, RF, SIZES } from '../../../shared/constant';

const PaymentSuccessScreen = ({ route, navigation }) => {
  const { amount } = route.params;
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <MainView topSafe={true}>
      <CustomHeader title="Payment Successful" />

      <View style={styles.container}>
        <View style={styles.successIcon}>
          <Text style={styles.checkmark}>✓</Text>
        </View>

        <Text style={styles.title}>Payment Successful!</Text>
        <Text style={styles.amount}>₹{amount}</Text>
        <Text style={styles.subtitle}>
          has been added to your wallet
        </Text>

        <View style={styles.buttonContainer}>
          <PrimaryButton
            title="Back to Wallet"
            onPress={() => navigation.replace('Wallet')}
          />
        </View>
      </View>
    </MainView>
  );
};

export default PaymentSuccessScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: RF(20),
  },
  successIcon: {
    width: RF(100),
    height: RF(100),
    borderRadius: RF(50),
    backgroundColor: COLORS.SUCCESS || '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: RF(30),
  },
  checkmark: {
    fontSize: RF(60),
    color: COLORS.WHITE,
    fontWeight: 'bold',
  },
  title: {
    color: COLORS.BLACK,
    fontSize: RF(24),
    fontFamily: FONTS.BOLD,
    textAlign: 'center',
    marginBottom: RF(10),
  },
  amount: {
    color: COLORS.PRIMARY,
    fontSize: RF(36),
    fontFamily: FONTS.BOLD,
    textAlign: 'center',
    marginBottom: RF(10),
  },
  subtitle: {
    color: COLORS.SECONDARY,
    fontSize: RF(16),
    fontFamily: FONTS.MEDIUM,
    textAlign: 'center',
    marginBottom: RF(50),
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: RF(20),
  },
});
