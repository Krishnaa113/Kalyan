import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CheckCheck } from 'lucide-react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const ChatMessage = ({ message, isMe }) => {
    return (
        <View style={[styles.container, isMe ? styles.myContainer : styles.otherContainer]}>
            <View style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble]}>
                <Text style={[styles.messageText, isMe ? styles.myText : styles.otherText]}>
                    {message.text}
                </Text>
            </View>
            <View style={[styles.metaContainer, isMe ? styles.myMeta : styles.otherMeta]}>
                {isMe && <CheckCheck size={RF(14)} color="#4CAF50" style={styles.checkIcon} />}
                <Text style={styles.timeText}>{message.time}</Text>
            </View>
        </View>
    );
};

export default ChatMessage;

const styles = StyleSheet.create({
    container: {
        marginBottom: RF(15),
        maxWidth: '85%',
    },
    myContainer: {
        alignSelf: 'flex-end',
    },
    otherContainer: {
        alignSelf: 'flex-start',
    },
    bubble: {
        padding: RF(12),
        borderRadius: RF(15),
    },
    myBubble: {
        backgroundColor: COLORS.WHITE,
        borderTopRightRadius: RF(4),
    },
    otherBubble: {
        backgroundColor: '#7ED321',
        borderTopLeftRadius: RF(4),
    },
    messageText: {
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        lineHeight: RF(20),
    },
    myText: {
        color: '#4A4A4A',
    },
    otherText: {
        color: COLORS.WHITE,
    },
    metaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: RF(4),
    },
    myMeta: {
        justifyContent: 'flex-end',
    },
    otherMeta: {
        justifyContent: 'flex-start',
    },
    timeText: {
        fontSize: RF(10),
        color: COLORS.GREY || '#8F98B2',
        fontFamily: FONTS.REGULAR,
    },
    checkIcon: {
        marginRight: RF(4),
    },
});
