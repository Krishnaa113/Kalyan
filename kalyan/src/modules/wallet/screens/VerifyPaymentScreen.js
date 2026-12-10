import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, RF, SIZES } from '../../../shared/constant';
import { useToast } from '../../../shared/context/ToastContext';
import { verifyUTR } from '../../../shared/services/api';
import { addMoneyToWallet, fetchUserWallet } from '../store/walletSlice';
import upiService from '../../../shared/services/upi/upiService';

const VerifyPaymentScreen = ({ route, navigation }) => {
  const { txnRef, amount } = route.params;
  const [utrNumber, setUtrNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.profile);
  const { showToast } = useToast();
  const safeAreaInsets = useSafeAreaInsets();

  const handleVerify = async () => {
    // UTR is always 12 digits
    if (!upiService.validateUTR(utrNumber)) {
      showToast('error', 'Please enter a valid 12-digit UTR number');
      return;
    }

    console.log('User object from state:', user);
    console.log('User ID:', user?._id);
    console.log('User ID (id):', user?.id);

    setLoading(true);
    try {
      // Send to backend for verification
      const userId = user?._id || user?.id;
      console.log('Verifying UTR:', { utrNumber, txnRef, amount, userId });
      const result = await verifyUTR({ utrNumber, txnRef, amount, userId });
      console.log('Verification result:', result);

      // Handle different response structures
      const isSuccess = result?.success || result?.data?.success || result === true;
      const exists = result?.exists || result?.data?.exists;
      console.log('Is success:', isSuccess);
      console.log('UTR exists:', exists);

      if (isSuccess) {
        // Only NOW credit the wallet
        const response = await dispatch(addMoneyToWallet({
          amount: parseInt(amount),
          paymentId: txnRef,
          utr: utrNumber
        }))?.unwrap();

        if (response?.pending) {
          // Manual UTR payments are credited only after admin approval.
          showToast('success', response?.message || 'Payment submitted. Money will be added after verification.');
          navigation.goBack();
        } else if (response?.success) {
          // Refresh wallet to get updated balance
          await dispatch(fetchUserWallet());
          showToast('success', 'Payment verified successfully!');
          navigation.replace('PaymentSuccess', { amount });
        } else {
          showToast('error', response?.message || 'Failed to add money to wallet');
        }
      } else {
        // Check if UTR already exists
        if (exists) {
          const errorMessage = result?.message || result?.data?.message || 'This UTR number has already been used';
          console.log('UTR already exists:', errorMessage);
          showToast('error', errorMessage);
        } else {
          const errorMessage = result?.message || result?.data?.message || result?.error || 'Verification failed';
          console.log('Verification failed with message:', errorMessage);
          showToast('error', errorMessage);
        }
      }
    } catch (e) {
      showToast('error', 'Verification failed. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainView topSafe={true}>
      <CustomHeader title="Verify Payment" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.container}>
            <Text style={styles.title}>Confirm Your Payment</Text>
            <Text style={styles.subtitle}>
              Paid ₹{amount} to 0793533a0272143.bqr@kotak?
            </Text>
            
            <Text style={styles.label}>Enter UTR / Transaction ID</Text>
            <TextInput
              style={styles.input}
              placeholder="12-digit UTR number"
              placeholderTextColor={COLORS.GREY}
              keyboardType="numeric"
              maxLength={12}
              value={utrNumber}
              onChangeText={setUtrNumber}
            />
            
            <Text style={styles.hint}>
              Find UTR in your UPI app → Transaction History → This payment
            </Text>

            <PrimaryButton
              title={loading ? 'Verifying...' : 'Verify & Add Points'}
              onPress={handleVerify}
              loading={loading}
              disabled={utrNumber.length !== 12}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MainView>
  );
};

export default VerifyPaymentScreen;

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: RF(20),
    paddingBottom: RF(30),
  },
  container: {
    marginTop: RF(30),
  },
  title: {
    color: COLORS.BLACK,
    fontSize: RF(24),
    fontFamily: FONTS.BOLD,
    textAlign: 'center',
    marginBottom: RF(15),
  },
  subtitle: {
    color: COLORS.SECONDARY,
    fontSize: RF(16),
    fontFamily: FONTS.MEDIUM,
    textAlign: 'center',
    marginBottom: RF(30),
    lineHeight: RF(24),
  },
  label: {
    color: COLORS.BLACK,
    fontSize: RF(16),
    fontFamily: FONTS.MEDIUM,
    marginBottom: RF(10),
  },
  input: {
    backgroundColor: COLORS.WHITE,
    borderRadius: RF(10),
    paddingHorizontal: RF(15),
    paddingVertical: RF(15),
    fontSize: RF(16),
    fontFamily: FONTS.MEDIUM,
    color: COLORS.BLACK,
    marginBottom: RF(15),
  },
  hint: {
    color: COLORS.GREY,
    fontSize: RF(13),
    fontFamily: FONTS.REGULAR,
    textAlign: 'center',
    marginBottom: RF(30),
    lineHeight: RF(20),
  },
});
