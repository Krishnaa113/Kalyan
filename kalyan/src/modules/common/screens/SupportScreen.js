import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { MessageCircle, Phone, Mail } from 'lucide-react-native';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import HTMLView from 'react-native-htmlview';
import WhatsAppSupport from '../../wallet/components/WhatsAppSupport';
import { openWhatsApp, openDialer, openEmail } from '../../../shared/utils/linkingUtils';
import { postApi } from '../../../shared/services/api';
import { useToast } from '../../../shared/context/ToastContext';

const SupportScreen = ({ route }) => {
    const navigation = useNavigation();
    const { showToast } = useToast();
    const { title, contentKey } = route.params || {};
    const { data: companyData } = useSelector((state) => state.company);
    const { user } = useSelector((state) => state.profile);

    const [queryText, setQueryText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const content = companyData && contentKey ? companyData[contentKey] : '';
    const whatsappNumber = companyData?.contact?.whatsapp || companyData?.whatsappNo || '';
    const phoneNumber = companyData?.contact?.mobile || companyData?.phoneNo || '';
    const emailAddress = companyData?.contact?.email || companyData?.email || '';

    const handleSubmitQuery = async () => {
        if (!queryText.trim()) {
            showToast('error', 'Please describe your issue or query');
            return;
        }
        try {
            setSubmitting(true);
            const res = await postApi('queries', {
                userName: user?.name || 'User',
                mobile: user?.mobile || '',
                email: user?.email || '',
                query: queryText.trim(),
            });
            if (res?.data?.success) {
                showToast('success', 'Query submitted! Our team will contact you soon.');
                setQueryText('');
            } else {
                showToast('error', res?.data?.message || 'Could not submit query');
            }
        } catch (error) {
            showToast('error', 'Failed to submit query');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title={title || 'Support'} />
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {content ? (
                    <HTMLView
                        value={content.replace(/(\r\n|\n|\r)/gm, '')}
                        stylesheet={htmlStyles}
                    />
                ) : !contentKey ? (
                    <View style={styles.supportWrapper}>
                        <TouchableOpacity
                            style={styles.chatCard}
                            activeOpacity={0.85}
                            onPress={() => navigation.navigate('Chat')}
                        >
                            <MessageCircle size={RF(22)} color={COLORS.WHITE} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.chatCardTitle}>Live Chat Support</Text>
                                <Text style={styles.chatCardSub}>Chat directly with admin support</Text>
                            </View>
                        </TouchableOpacity>

                        {(Boolean(phoneNumber) || Boolean(emailAddress)) && (
                            <View style={styles.contactCard}>
                                <Text style={styles.cardHeading}>Contact Us</Text>
                                {Boolean(phoneNumber) && (
                                    <TouchableOpacity
                                        style={styles.contactRow}
                                        onPress={() => openDialer(phoneNumber)}
                                    >
                                        <Phone size={RF(16)} color={COLORS.PRIMARY} />
                                        <Text style={styles.contactValue}>{phoneNumber}</Text>
                                    </TouchableOpacity>
                                )}
                                {Boolean(emailAddress) && (
                                    <TouchableOpacity
                                        style={styles.contactRow}
                                        onPress={() => openEmail(emailAddress, 'App Support Query')}
                                    >
                                        <Mail size={RF(16)} color={COLORS.PRIMARY} />
                                        <Text style={styles.contactValue}>{emailAddress}</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}

                        <View style={styles.queryCard}>
                            <Text style={styles.cardHeading}>Submit a Query</Text>
                            <TextInput
                                style={styles.queryInput}
                                placeholder="Write your query or complaint here..."
                                placeholderTextColor={COLORS.GREY}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                                value={queryText}
                                onChangeText={setQueryText}
                            />
                            <TouchableOpacity
                                style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
                                activeOpacity={0.85}
                                onPress={handleSubmitQuery}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <ActivityIndicator color={COLORS.WHITE} />
                                ) : (
                                    <Text style={styles.submitBtnText}>Submit Query</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : null}

                {Boolean(whatsappNumber) && (
                    <WhatsAppSupport
                        number={whatsappNumber}
                        onPress={() => openWhatsApp(whatsappNumber)}
                    />
                )}
            </ScrollView>
        </MainView>
    );
};

export default SupportScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.SURFACE,
    },
    scrollContent: {
        flexGrow: 1,
        padding: RF(20),
    },
    supportWrapper: {
        gap: RF(14),
        marginBottom: RF(14),
    },
    chatCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(14),
        backgroundColor: COLORS.PRIMARY,
        padding: RF(16),
        borderRadius: RF(14),
    },
    chatCardTitle: {
        color: COLORS.WHITE,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
    },
    chatCardSub: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(2),
    },
    contactCard: {
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(14),
        padding: RF(16),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        gap: RF(10),
    },
    cardHeading: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(15),
        fontFamily: FONTS.BOLD,
    },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(10),
    },
    contactValue: {
        color: COLORS.TEXT_PRIMARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
    queryCard: {
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(14),
        padding: RF(16),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        gap: RF(10),
    },
    queryInput: {
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        borderRadius: RF(10),
        padding: RF(12),
        minHeight: RF(100),
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        backgroundColor: COLORS.SURFACE,
    },
    submitBtn: {
        backgroundColor: COLORS.PRIMARY,
        paddingVertical: RF(12),
        borderRadius: RF(10),
        alignItems: 'center',
    },
    submitBtnText: {
        color: COLORS.WHITE,
        fontSize: RF(14),
        fontFamily: FONTS.BOLD,
    },
});

const htmlStyles = StyleSheet.create({
    p: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(10),
    },
    strong: {
        color: COLORS.BLACK,
        fontWeight: 'bold',
        fontFamily: FONTS.BOLD,
    },
    span: {
        color: COLORS.BLACK,
    },
    b: {
        color: COLORS.BLACK,
        fontWeight: 'bold',
    },
    a: {
        color: COLORS.BLUE,
        textDecorationLine: 'underline',
    },
    div: {
        color: COLORS.BLACK,
    }
});
