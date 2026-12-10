import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, FlatList } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import {
    formatSangamNumber,
    validateSangamBet,
    getAllPannaNumbers,
    getAnkNumbers,
    isHalfSangamGame,
} from '../utils/betGameUtils';

// Half Sangam has two formats; Full Sangam is always panna + panna.
const HALF_FORMATS = [
    { key: 'PANNA_ANK', label: 'Open Panna + Close Ank', example: 'e.g. 128-5' },
    { key: 'ANK_PANNA', label: 'Open Ank + Close Panna', example: 'e.g. 1-357' },
];

const SangamBetForm = ({ gameName, onConfirm }) => {
    const isHalf = isHalfSangamGame(gameName);
    const [format, setFormat] = useState('PANNA_ANK');
    const [side, setSide] = useState('open');
    const [openPart, setOpenPart] = useState('');
    const [closePart, setClosePart] = useState('');
    const [error, setError] = useState('');

    const sideType = (s) => {
        if (!isHalf) return 'Panna';
        if (format === 'PANNA_ANK') return s === 'open' ? 'Panna' : 'Ank';
        return s === 'open' ? 'Ank' : 'Panna';
    };
    const gridNumbers = sideType(side) === 'Ank' ? getAnkNumbers() : getAllPannaNumbers();
    const selected = side === 'open' ? openPart : closePart;

    const changeFormat = (key) => {
        setFormat(key);
        setOpenPart('');
        setClosePart('');
        setSide('open');
        setError('');
    };

    const handlePick = (value) => {
        setError('');
        if (side === 'open') {
            setOpenPart(value);
            if (!closePart) setSide('close');
        } else {
            setClosePart(value);
        }
    };

    const handleSubmit = () => {
        const check = validateSangamBet(gameName, openPart, closePart);
        if (!check.valid) {
            setError(check.message);
            return;
        }
        onConfirm({
            openPart: check.openPart,
            closePart: check.closePart,
            displayNumber: formatSangamNumber(check.openPart, check.closePart),
        });
    };

    const renderSideTab = (s) => {
        const active = side === s;
        const value = s === 'open' ? openPart : closePart;
        return (
            <TouchableOpacity
                key={s}
                style={[styles.sideTab, active && styles.sideTabActive]}
                onPress={() => setSide(s)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
            >
                <Text style={[styles.sideLabel, active && styles.sideLabelActive]}>
                    {s === 'open' ? 'Open' : 'Close'} {sideType(s)}
                </Text>
                <Text style={[styles.sideValue, active && styles.sideLabelActive]}>{value || '—'}</Text>
            </TouchableOpacity>
        );
    };

    const header = (
        <View>
            <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>{isHalf ? 'Half Sangam' : 'Full Sangam'}</Text>
                <Text style={styles.infoText}>
                    {isHalf
                        ? 'Pick a panna on one side and an ank on the other. Result 128-15-357 wins 128-5 and 1-357.'
                        : 'Pick the Open Panna and the Close Panna. Result 128-15-357 wins 128-357.'}
                </Text>
            </View>

            {isHalf && (
                <View style={styles.formatRow}>
                    {HALF_FORMATS.map((f) => {
                        const active = format === f.key;
                        return (
                            <TouchableOpacity
                                key={f.key}
                                style={[styles.formatChip, active && styles.formatChipActive]}
                                onPress={() => changeFormat(f.key)}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityState={{ selected: active }}
                            >
                                <Text style={[styles.formatLabel, active && styles.formatLabelActive]}>{f.label}</Text>
                                <Text style={[styles.formatExample, active && styles.formatLabelActive]}>{f.example}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}

            <View style={styles.sideRow}>{['open', 'close'].map(renderSideTab)}</View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {openPart && closePart ? (
                <TouchableOpacity onPress={handleSubmit} activeOpacity={0.85}>
                    <LinearGradient
                        colors={['#FFEFC2', '#F0A71E']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.submitBtn}
                    >
                        <Text style={styles.submitText}>
                            Continue to Bid · {formatSangamNumber(openPart, closePart)}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>
            ) : null}

            <Text style={styles.sectionLabel}>
                Select {side === 'open' ? 'Open' : 'Close'} {sideType(side)}
            </Text>
        </View>
    );

    return (
        <FlatList
            data={gridNumbers}
            key={sideType(side)}
            keyExtractor={(item) => item}
            numColumns={5}
            ListHeaderComponent={header}
            columnWrapperStyle={styles.pannaRow}
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
            initialNumToRender={30}
            maxToRenderPerBatch={40}
            renderItem={({ item }) => {
                const isSelected = item === selected;
                return (
                    <TouchableOpacity
                        style={[styles.pannaBox, isSelected && styles.selectedPannaBox]}
                        onPress={() => handlePick(item)}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                    >
                        <Text style={[styles.pannaText, isSelected && styles.selectedPannaText]}>{item}</Text>
                    </TouchableOpacity>
                );
            }}
        />
    );
};

export default SangamBetForm;

const styles = StyleSheet.create({
    container: {
        padding: RF(15),
        paddingBottom: RF(40),
    },
    infoCard: {
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(12),
        padding: RF(16),
        marginBottom: RF(14),
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.06)',
    },
    infoTitle: {
        color: COLORS.PRIMARY,
        fontFamily: FONTS.BOLD,
        fontSize: RF(16),
        marginBottom: RF(6),
    },
    infoText: {
        color: COLORS.TEXT_SECONDARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(13),
        lineHeight: RF(20),
    },
    formatRow: {
        flexDirection: 'row',
        gap: RF(10),
        marginBottom: RF(14),
    },
    formatChip: {
        flex: 1,
        borderRadius: RF(10),
        borderWidth: 1.5,
        borderColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.WHITE,
        paddingVertical: RF(10),
        paddingHorizontal: RF(8),
        alignItems: 'center',
    },
    formatChipActive: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY_DARK,
    },
    formatLabel: {
        color: COLORS.TEXT_PRIMARY,
        fontFamily: FONTS.BOLD,
        fontSize: RF(12),
        textAlign: 'center',
    },
    formatExample: {
        color: COLORS.TEXT_SECONDARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(11),
        marginTop: RF(2),
    },
    formatLabelActive: {
        color: COLORS.WHITE,
    },
    sideRow: {
        flexDirection: 'row',
        gap: RF(10),
        marginBottom: RF(14),
    },
    sideTab: {
        flex: 1,
        alignItems: 'center',
        borderRadius: RF(10),
        borderWidth: 1.5,
        borderColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.WHITE,
        paddingVertical: RF(8),
    },
    sideTabActive: {
        borderColor: COLORS.PRIMARY_DARK,
        backgroundColor: COLORS.PRIMARY,
    },
    sideLabel: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(11),
        fontFamily: FONTS.MEDIUM,
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    sideLabelActive: {
        color: COLORS.WHITE,
    },
    sideValue: {
        color: COLORS.PRIMARY,
        fontSize: RF(18),
        fontFamily: FONTS.BOLD,
        marginTop: RF(2),
    },
    sectionLabel: {
        color: COLORS.TEXT_SECONDARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(14),
        marginTop: RF(6),
        marginBottom: RF(10),
    },
    pannaRow: {
        justifyContent: 'space-between',
        marginBottom: RF(8),
    },
    pannaBox: {
        width: '18%',
        aspectRatio: 1,
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(8),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: COLORS.GREY_LIGHT,
    },
    selectedPannaBox: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY_DARK,
    },
    pannaText: {
        color: COLORS.TEXT_PRIMARY,
        fontSize: RF(13),
        fontFamily: FONTS.MEDIUM,
    },
    selectedPannaText: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
    },
    errorText: {
        color: '#F44336',
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(13),
        marginBottom: RF(12),
        textAlign: 'center',
    },
    submitBtn: {
        borderRadius: RF(14),
        height: RF(52),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: RF(8),
    },
    submitText: {
        color: COLORS.BLACK,
        fontFamily: FONTS.BOLD,
        fontSize: RF(16),
    },
});
