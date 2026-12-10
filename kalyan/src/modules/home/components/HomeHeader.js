import React from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { Menu, Bell } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, IMAGES } from '../../../shared/constant';
import { RF } from '../../../shared/utils/responsiveFont';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { formatAmount } from '../../../shared/utils/amountUtils';

const HomeHeader = ({ balance = "0" }) => {
    const navigation = useNavigation();
    const { unseenCount } = useSelector((state) => state.notification);
    
    return (
        <LinearGradient
            colors={[COLORS.GRADIENT_START, COLORS.GRADIENT_END]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.container}
        >
            <Pressable
                style={styles.menuContainer}
                onPress={() => navigation.openDrawer()}
            >
                <Menu size={RF(24)} color={COLORS.WHITE} />
            </Pressable>

            <View style={styles.logoContainer}>
                <Image
                    source={IMAGES.LOGO}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.rightSection}>
                <Pressable
                    style={styles.walletContainer}
                    onPress={() => navigation.navigate('Wallet')}
                >
                    <Text style={styles.balanceText}>₹{formatAmount(balance)}</Text>
                </Pressable>
                
                <Pressable
                    style={styles.notificationContainer}
                    onPress={() => navigation.navigate('Notification')}
                >
                    <Bell size={RF(20)} color={COLORS.WHITE} />
                    {unseenCount > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{unseenCount}</Text>
                        </View>
                    )}
                </Pressable>
            </View>
        </LinearGradient>
    );
};

export default HomeHeader;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: RF(15),
        paddingVertical: RF(12),
    },
    menuContainer: {
        width: RF(40),
        height: RF(40),
        borderRadius: RF(20),
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        width: RF(120),
        height: RF(40),
    },
    rightSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(10),
    },
    walletContainer: {
        borderWidth: 1.5,
        borderColor: COLORS.WHITE,
        paddingHorizontal: RF(12),
        paddingVertical: RF(6),
        borderRadius: RF(20),
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    balanceText: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
        fontSize: RF(14),
    },
    notificationContainer: {
        width: RF(40),
        height: RF(40),
        borderRadius: RF(20),
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: RF(2),
        right: RF(2),
        backgroundColor: COLORS.RED,
        width: RF(16),
        height: RF(16),
        borderRadius: RF(8),
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    badgeText: {
        color: COLORS.WHITE,
        fontSize: RF(9),
        fontFamily: FONTS.BOLD,
    },
});
