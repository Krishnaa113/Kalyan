import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Text, ActivityIndicator } from 'react-native';
import { SendHorizontal } from 'lucide-react-native';
import { useSelector } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { getApi, postApi } from '../../../shared/services/api';
import SocketService from '../../../shared/services/socket.io/socketService';
import { useToast } from '../../../shared/context/ToastContext';
import ChatMessage from '../components/ChatMessage';

const formatChatItem = (msg) => {
    const dt = msg?.createdAt ? new Date(msg.createdAt) : new Date();
    const time = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return {
        id: msg._id || `${dt.getTime()}-${Math.random()}`,
        text: msg.message || '',
        time,
        isMe: msg.sender === 'USER',
    };
};

const ChatScreen = () => {
    const { user } = useSelector((state) => state.profile);
    const { showToast } = useToast();
    const userId = user?._id || user?.id;

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    const loadHistory = useCallback(async () => {
        try {
            const res = await getApi('chat/history');
            const list = res?.data?.data || [];
            if (Array.isArray(list)) {
                setMessages([...list].reverse().map(formatChatItem));
            }
        } catch (error) {
            console.log('Chat history error:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadHistory();

        SocketService.connect();
        if (userId) {
            SocketService.emit('joinRoom', userId);
        }

        const handleIncoming = (incoming) => {
            if (!incoming?._id && !incoming?.message) return;
            const formatted = formatChatItem(incoming);
            setMessages((prev) => {
                if (prev.some((m) => m.id === formatted.id)) return prev;
                return [formatted, ...prev];
            });
        };

        SocketService.on('receiveMessage', handleIncoming);
        return () => {
            SocketService.off('receiveMessage');
        };
    }, [loadHistory, userId]);

    const handleSend = async () => {
        const trimmed = message.trim();
        if (!trimmed || sending) return;

        try {
            setSending(true);
            const res = await postApi('chat/send', { message: trimmed });
            if (res?.data?.success && res?.data?.data) {
                const formatted = formatChatItem(res.data.data);
                setMessages((prev) => {
                    if (prev.some((m) => m.id === formatted.id)) return prev;
                    return [formatted, ...prev];
                });
                setMessage('');
            } else {
                showToast('error', res?.data?.message || 'Failed to send message');
            }
        } catch (error) {
            showToast('error', 'Failed to send message');
        } finally {
            setSending(false);
        }
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Help & Support" />

            {/* Android 15+ (targetSdk 35+) ignores adjustResize, so pad there too */}
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' || Platform.Version >= 35 ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? RF(90) : 0}
            >
                {loading ? (
                    <View style={styles.centerBox}>
                        <ActivityIndicator color={COLORS.PRIMARY} />
                    </View>
                ) : (
                    <FlatList
                        data={messages}
                        renderItem={({ item }) => <ChatMessage message={item} isMe={item.isMe} />}
                        keyExtractor={(item) => String(item.id)}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        inverted={messages.length > 0}
                        ListEmptyComponent={
                            <View style={styles.centerBox}>
                                <Text style={styles.emptyText}>No messages yet. Ask us anything!</Text>
                            </View>
                        }
                    />
                )}

                    <View style={styles.inputContainer}>
                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                placeholder="Write a message..."
                                placeholderTextColor="#8F8F8F"
                                value={message}
                                onChangeText={setMessage}
                                multiline
                            />
                            <TouchableOpacity
                                style={[styles.sendButton, sending && { opacity: 0.7 }]}
                                onPress={handleSend}
                                disabled={sending}
                            >
                                {sending ? (
                                    <ActivityIndicator size="small" color={COLORS.WHITE} />
                                ) : (
                                    <SendHorizontal size={RF(18)} color={COLORS.WHITE} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
            </KeyboardAvoidingView>
        </MainView>
    );
};

export default ChatScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.SURFACE,
    },
    listContent: {
        paddingHorizontal: RF(15),
        paddingVertical: RF(20),
    },
    inputContainer: {
        paddingHorizontal: RF(15),
        paddingVertical: RF(10),
        backgroundColor: COLORS.BACKGROUND,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(25),
        paddingHorizontal: RF(10),
        minHeight: RF(50),
    },
    iconButton: {
        padding: RF(8),
    },
    input: {
        flex: 1,
        fontSize: RF(14),
        color: COLORS.BLACK,
        maxHeight: RF(100),
        paddingHorizontal: RF(10),
    },
    sendButton: {
        backgroundColor: '#4338CA', // Indigo/Blue color from image
        width: RF(36),
        height: RF(36),
        borderRadius: RF(18),
        justifyContent: 'center',
        alignItems: 'center',
    },
    centerBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: RF(24),
    },
    emptyText: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        textAlign: 'center',
    },
});
