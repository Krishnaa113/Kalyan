import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Landmark, Trash2, Smartphone } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const BankCard = ({ item, index, onDelete }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;
    const isUPI = item?.type === 'UPI';
    const isMobile = item?.type === 'MOBILE';

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 600,
            delay: index * 100,
            useNativeDriver: true,
        }).start();
    }, [index]);

    const animatedStyle = {
        opacity: animatedValue,
        transform: [
            {
                translateY: animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                }),
            },
        ],
    };

    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <View style={styles.cardHeader}>
                <View style={styles.iconCircle}>
                    {isUPI || isMobile ? (
                        <Smartphone size={RF(24)} color={COLORS.BLACK} />
                    ) : (
                        <Landmark size={RF(24)} color={COLORS.BLACK} />
                    )}
                </View>
                <View style={styles.bankDetails}>
                    <Text numberOfLines={1} style={styles.bankName}>
                        {isUPI ? 'UPI' : isMobile ? 'Mobile' : (item?.bankName || 'Bank Name')}
                    </Text>
                    {!isUPI && !isMobile && <Text numberOfLines={1} style={styles.holderName}>{item?.accountHolderName || 'Account Holder'}</Text>}
                </View>
                <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => onDelete && onDelete(item)}
                    activeOpacity={0.7}
                >
                    <Trash2 size={RF(20)} color={COLORS.RED} />
                </TouchableOpacity>
            </View>

            <View style={styles.cardBody}>
                <View style={styles.infoRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.label}>
                            {isUPI ? 'UPI ID' : isMobile ? 'Mobile Number' : 'Account Number'}
                        </Text>
                        <Text style={styles.value}>
                            {isUPI
                                ? (item?.upiId || 'example@upi')
                                : isMobile
                                ? (item?.mobileNumber || '1234567890')
                                : (item?.accountNumber ? `XXXX XXXX ${item.accountNumber.slice(-4)}` : 'XXXX XXXX XXXX')
                            }
                        </Text>
                    </View>
                    {!isUPI && !isMobile && (
                        <View style={styles.alignRight}>
                            <Text style={styles.label}>IFSC Code</Text>
                            <Text style={styles.value}>{item?.ifscCode || 'IFSC'}</Text>
                        </View>
                    )}
                </View>
            </View>
        </Animated.View>
    );
};

export default BankCard;

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(16),
        padding: RF(20),
        marginBottom: RF(16),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        position: 'relative',
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        marginBottom: RF(15),
    },
    iconCircle: {
        width: RF(50),
        height: RF(50),
        borderRadius: RF(25),
        backgroundColor: COLORS.PRIMARY,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: RF(15),
    },
    bankDetails: {
        flex: 1,
    },
    bankName: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.BOLD,
    },
    holderName: {
        color: COLORS.GREY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(2),
    },
    deleteBtn: {
        width: RF(40),
        height: RF(40),
        borderRadius: RF(20),
        backgroundColor: 'rgba(255, 82, 82, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardBody: {
        marginTop: RF(5),
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    label: {
        color: COLORS.GREY,
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(4),
    },
    value: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    alignRight: {
        alignItems: 'flex-end',
    },
});
