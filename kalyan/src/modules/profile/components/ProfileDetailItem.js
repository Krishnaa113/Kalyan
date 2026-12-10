import React from 'react';
import { StyleSheet, View, Text, TextInput } from 'react-native';
import { CheckCircle2, ChevronDown } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const ProfileDetailItem = ({ label, value, type = 'text', verified = true, editable = false, onChangeText, placeholder, keyboardType, autoCapitalize, error }) => {
    return (
        <View style={styles.detailItem}>
            <Text style={styles.label}>{label}</Text>
            <View style={[styles.inputRow, error && styles.inputRowError]}>
                <TextInput
                    style={styles.input}
                    value={value}
                    editable={editable}
                    onChangeText={onChangeText}
                    placeholderTextColor={COLORS.TEXT_TERTIARY}
                    placeholder={placeholder}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                />
                {type === 'dropdown' ? (
                    <ChevronDown size={RF(20)} color={COLORS.PRIMARY} />
                ) : (
                    verified && <CheckCircle2 size={RF(20)} color={COLORS.GREEN} />
                )}
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
    );
};

export default ProfileDetailItem;

const styles = StyleSheet.create({
    detailItem: {
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(12),
        padding: RF(14),
        marginBottom: RF(12),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    label: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(12),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(6),
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.PRIMARY_LIGHT,
        paddingBottom: RF(4),
    },
    inputRowError: {
        borderBottomColor: COLORS.RED,
    },
    input: {
        color: COLORS.TEXT_PRIMARY,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
        flex: 1,
        padding: 0,
    },
    errorText: {
        color: COLORS.RED,
        fontSize: RF(11),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(4),
    },
});
