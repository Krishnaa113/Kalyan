import React from 'react';
import { StyleSheet, Text, TouchableOpacity, FlatList } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    isJodiGame,
    isPannaOrSangamGame,
    isSingleDigitGame,
    getPannaNumbersForGame,
} from '../utils/betGameUtils';

const JodiGrid = ({ onNumberPress, selectedNumbers = {}, gameName = '' }) => {
    const safeAreaInsets = useSafeAreaInsets();

    // Determine range and formatting based on game type
    let numbers = [];
    let numColumns = 5;

    if (isSingleDigitGame(gameName)) {
        numbers = Array.from({ length: 10 }, (_, i) => i.toString());
        numColumns = 2;
    } else if (isJodiGame(gameName)) {
        numbers = Array.from({ length: 100 }, (_, i) =>
            i.toString().padStart(2, '0')
        );
        numColumns = 5;
    } else if (isPannaOrSangamGame(gameName)) {
        numbers = getPannaNumbersForGame(gameName);
        numColumns = 5;
    } else {
        // Default (fallback) - e.g. for searching or other modes
        numbers = Array.from({ length: 100 }, (_, i) => i.toString().padStart(2, '0'));
        numColumns = 5;
    }

    const useLargeTiles = isSingleDigitGame(gameName);

    const renderItem = ({ item }) => {
        const isSelected = !!selectedNumbers[item];
        const isSingleDigit = item.length === 1;
        const isThreeDigit = item.length === 3;

        return (
            <TouchableOpacity
                style={[
                    styles.numberBox,
                    isSelected && styles.selectedBox,
                    useLargeTiles && isSingleDigit && styles.largeBox,
                ]}
                onPress={() => onNumberPress(item)}
                activeOpacity={0.7}
            >
                <Text style={[
                    styles.numberText,
                    isSelected && styles.selectedText,
                    useLargeTiles && isSingleDigit && styles.largeText,
                    isThreeDigit && styles.pannaText,
                ]}>
                    {item}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <FlatList
            data={numbers}
            renderItem={renderItem}
            keyExtractor={(item) => item}
            numColumns={numColumns}
            key={numColumns}
            columnWrapperStyle={styles.row}
            contentContainerStyle={[styles.gridContainer, { paddingBottom: safeAreaInsets.bottom + RF(20) }]}
            showsVerticalScrollIndicator={false}
            initialNumToRender={20}
            maxToRenderPerBatch={40}
            windowSize={10}
        />
    );
};

export default JodiGrid;

const styles = StyleSheet.create({
    gridContainer: {
        paddingHorizontal: RF(15),
        paddingTop: RF(10),
        paddingBottom: RF(20),
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: RF(10),
    },
    numberBox: {
        width: '18%',
        aspectRatio: 1,
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(8),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: COLORS.GREY_LIGHT,
        elevation: 2,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
    },
    largeBox: {
        width: '45%',
        aspectRatio: 1.5,
    },
    selectedBox: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY_DARK,
    },
    numberText: {
        color: COLORS.TEXT_PRIMARY,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    largeText: {
        fontSize: RF(24),
    },
    pannaText: {
        fontSize: RF(13),
    },
    selectedText: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
    },
});
