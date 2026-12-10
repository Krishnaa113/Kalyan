import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS } from '../../constant';
import { RF } from '../../utils/responsiveFont';

const PrimaryButton = ({
    title,
    onPress,
    loading = false,
    disabled = false,
    containerStyle,
    textStyle,
    gradientColors = [COLORS.GRADIENT_START, COLORS.GRADIENT_END],
    height = RF(54),
    borderRadius = RF(27),
    Icon,
}) => {
    const isDisabled = loading || disabled;

    return (
        <TouchableOpacity
            style={[
                styles.buttonWrapper,
                { height, borderRadius },
                containerStyle,
                isDisabled && styles.disabledButton,
            ]}
            activeOpacity={0.8}
            onPress={onPress}
            disabled={isDisabled}
        >
            <LinearGradient
                colors={isDisabled && !loading ? [COLORS.GREY, COLORS.GREY] : gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}
            >
                {loading ? (
                    <ActivityIndicator color={COLORS.WHITE} size="small" />
                ) : (
                    <>
                        {Icon && <Icon size={RF(20)} color={COLORS.WHITE} style={{ marginRight: RF(10) }} />}
                        <Text style={[styles.buttonText, textStyle]}>{title}</Text>
                    </>
                )}
            </LinearGradient>
        </TouchableOpacity>
    );
};

export default PrimaryButton;

const styles = StyleSheet.create({
    buttonWrapper: {
        width: '100%',
        overflow: 'hidden',
        elevation: 4,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
    },
    disabledButton: {
        elevation: 0,
        shadowOpacity: 0,
        opacity: 0.7,
    },
    gradientButton: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: COLORS.WHITE,
        fontSize: RF(18),
        fontFamily: FONTS.BOLD,
    },
});
