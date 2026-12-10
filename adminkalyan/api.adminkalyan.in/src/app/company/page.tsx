"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Save, Building2, UploadCloud, Info, Phone, Mail, Globe, Image as ImageIcon, ToggleLeft, ToggleRight } from "lucide-react";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill-new'), {
    ssr: false,
    loading: () => <div className="h-64 w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl animate-pulse"></div>
});

interface CompanyData {
    companyName: string;
    phoneNo: string;
    whatsappNo: string;
    email: string;
    webUrl: string;
    aboutUs: string;
    privacyPolicy: string;
    termsCondition: string;
    withdrawalNotice: string;
    withdrawalEnabled: boolean;
    paymentGateway: 'trustope' | 'pay0';
}

export default function CompanySettingsPage() {
    const { token } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form State (Store as Markdown locally for the editor)
    const [formData, setFormData] = useState<CompanyData>({
        companyName: "",
        phoneNo: "",
        whatsappNo: "",
        email: "",
        webUrl: "",
        aboutUs: "",
        privacyPolicy: "",
        termsCondition: "",
        withdrawalNotice: "",
        withdrawalEnabled: true,
        paymentGateway: 'trustope',
    });

    // Image Handling State
    const [currentLogoUrl, setCurrentLogoUrl] = useState<string | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchCompanyData = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/company`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
            });
            const data = await res.json();

            if (data.success && data.data) {
                const cData = data.data;
                setFormData({
                    companyName: cData.companyName || "",
                    phoneNo: cData.phoneNo || "",
                    whatsappNo: cData.whatsappNo || "",
                    email: cData.email || "",
                    webUrl: cData.webUrl || "",
                    aboutUs: cData.aboutUs || "",
                    privacyPolicy: cData.privacyPolicy || "",
                    termsCondition: cData.termsCondition || "",
                    withdrawalNotice: cData.withdrawalNotice || "",
                    withdrawalEnabled: cData.withdrawalEnabled !== false,
                    paymentGateway: cData.paymentGateway === 'pay0' ? 'pay0' : 'trustope',
                });

                if (cData.companyLogo) {
                    setCurrentLogoUrl(cData.companyLogo);
                }
            } else {
                toast.error(data.message || "Failed to fetch company settings");
            }
        } catch (error) {
            console.error("Error fetching company data:", error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchCompanyData();
        }
    }, [token]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAboutUsChange = useCallback((value: string) => {
        setFormData(prev => ({ ...prev, aboutUs: value }));
    }, []);

    const handlePrivacyPolicyChange = useCallback((value: string) => {
        setFormData(prev => ({ ...prev, privacyPolicy: value }));
    }, []);

    const handleTermsConditionChange = useCallback((value: string) => {
        setFormData(prev => ({ ...prev, termsCondition: value }));
    }, []);

    const quillModules = useMemo(() => ({
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'align': [] }],
            ['link', 'image'],
            ['clean']
        ],
    }), []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];

            // Basic validation
            if (!file.type.startsWith('image/')) {
                toast.error("Please select a valid image file");
                return;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB Limit
                toast.error("Image size should be less than 5MB");
                return;
            }

            setLogoFile(file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const savePaymentGateway = async (gateway: 'trustope' | 'pay0') => {
        if (!token) {
            toast.error("Please log in again");
            return false;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/admin/company/payment-gateway`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify({ paymentGateway: gateway }),
            });
            const data = await res.json();

            if (data.success) {
                toast.success(`Payment gateway saved: ${gateway === 'pay0' ? 'Pay0' : 'Trustope'}`);
                setFormData(prev => ({ ...prev, paymentGateway: gateway }));
                return true;
            }

            toast.error(data.message || "Failed to save payment gateway");
            return false;
        } catch (error) {
            console.error("Error saving payment gateway:", error);
            toast.error("Could not save payment gateway");
            return false;
        }
    };

    const handlePaymentGatewaySelect = async (gateway: 'trustope' | 'pay0') => {
        if (gateway === formData.paymentGateway) return;
        setFormData(prev => ({ ...prev, paymentGateway: gateway }));
        await savePaymentGateway(gateway);
    };

    const saveWithdrawalEnabled = async (enabled: boolean) => {
        if (!token) {
            toast.error("Please log in again");
            return false;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/admin/company/withdrawal-enabled`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify({ withdrawalEnabled: enabled }),
            });
            const data = await res.json();

            if (data.success) {
                toast.success(enabled ? 'Withdrawals enabled' : 'Withdrawals disabled');
                setFormData(prev => ({ ...prev, withdrawalEnabled: enabled }));
                return true;
            }

            toast.error(data.message || "Failed to save withdrawal setting");
            return false;
        } catch (error) {
            console.error("Error saving withdrawal setting:", error);
            toast.error("Could not save withdrawal setting");
            return false;
        }
    };

    const handleWithdrawalToggle = async () => {
        const next = !formData.withdrawalEnabled;
        setFormData(prev => ({ ...prev, withdrawalEnabled: next }));
        await saveWithdrawalEnabled(next);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.companyName.trim()) {
            toast.error("Company Name is required");
            return;
        }

        setSaving(true);
        try {
            const submitData = new FormData();

            // Append all fields
            Object.entries(formData).forEach(([key, value]) => {
                if (typeof value === 'boolean') {
                    submitData.append(key, value ? 'true' : 'false');
                } else {
                    submitData.append(key, String(value ?? ''));
                }
            });

            // Append file if explicitly selected
            if (logoFile) {
                submitData.append('companyLogo', logoFile);
            }

            const res = await fetch(`${API_BASE_URL}/admin/company`, {
                method: "PUT",
                headers: {
                    // Do not set Content-Type to application/json, browser will set multipart/form-data boundary automatically
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: submitData,
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message || "Company settings updated successfully");
                if (data.data?.paymentGateway) {
                    toast.success(`Payment gateway: ${data.data.paymentGateway === 'pay0' ? 'Pay0' : 'Trustope'}`);
                }
                // Refresh data to get the exact latest server state
                fetchCompanyData();
                // Clear file selection state
                setLogoFile(null);
                setLogoPreview(null);
            } else {
                toast.error(data.message || "Failed to update settings");
            }
        } catch (error) {
            console.error("Error saving company data:", error);
            toast.error("Something went wrong while saving");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh]">
                <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mb-4" />
                <p className="text-gray-500 font-medium">Loading company settings...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="space-y-8 min-h-screen pb-20">
            {/* Header Section */}
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all sticky top-4 z-10 w-full backdrop-blur-md bg-opacity-90 dark:bg-opacity-90">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                            <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                            Company Details
                        </h1>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 pl-14">
                        Manage your company information, contact details, and policies.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-blue-600 rounded-xl hover:from-indigo-600 hover:to-blue-700 shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {saving ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Save className="w-5 h-5" />
                        )}
                        <span>Save Changes</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Basic Info & Contacts */}
                <div className="lg:col-span-1 space-y-8">
                    {/* Logo Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                            <ImageIcon className="w-5 h-5 text-indigo-500" />
                            Company Logo
                        </h2>

                        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors group">
                            <div className="relative w-32 h-32 mb-6 rounded-full overflow-hidden border-4 border-white dark:border-gray-800 shadow-md flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                                {logoPreview ? (
                                    <img src={logoPreview} alt="New Logo Preview" className="w-full h-full object-cover" />
                                ) : currentLogoUrl ? (
                                    <img src={currentLogoUrl} alt="Current Logo" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = "/placeholder-avatar.png"; }} />
                                ) : (
                                    <Building2 className="w-12 h-12 text-gray-300 dark:text-gray-600" />
                                )}

                                <div
                                    className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <UploadCloud className="w-6 h-6 text-white mb-1" />
                                    <span className="text-white text-xs font-semibold">Upload</span>
                                </div>
                            </div>

                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*"
                                className="hidden"
                            />

                            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                                Recommended size: 512x512px. Max size: 5MB.
                            </p>
                        </div>
                    </div>

                    {/* Contact Details Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                            <Phone className="w-5 h-5 text-blue-500" />
                            General & Contact info
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">Company Name *</label>
                                <input
                                    type="text"
                                    name="companyName"
                                    value={formData.companyName}
                                    onChange={handleInputChange}
                                    placeholder="E.g. KalyanBoss"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 flex items-center gap-1">
                                    <Phone className="w-3.5 h-3.5" /> Phone Number
                                </label>
                                <input
                                    type="text"
                                    name="phoneNo"
                                    value={formData.phoneNo}
                                    onChange={handleInputChange}
                                    placeholder="Enter Phone Number"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 flex items-center gap-1">
                                    <span className="shrink-0 text-[#25D366]">
                                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                                    </span>
                                    WhatsApp Number
                                </label>
                                <input
                                    type="text"
                                    name="whatsappNo"
                                    value={formData.whatsappNo}
                                    onChange={handleInputChange}
                                    placeholder="Enter WhatsApp Number"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 flex items-center gap-1">
                                    <Mail className="w-3.5 h-3.5" /> Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="support@example.com"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 flex items-center gap-1">
                                    <Globe className="w-3.5 h-3.5" /> Website URL
                                </label>
                                <input
                                    type="url"
                                    name="webUrl"
                                    value={formData.webUrl}
                                    onChange={handleInputChange}
                                    placeholder="https://example.com"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Payment Gateway Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                            <Globe className="w-5 h-5 text-emerald-500" />
                            Payment Gateway
                        </h2>

                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            Choose which gateway the mobile app uses for Add Money deposits. Saves immediately when you tap a gateway.
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4 font-mono">
                            API: {API_BASE_URL}
                        </p>

                        <div className="grid grid-cols-1 gap-3">
                            {(['trustope', 'pay0'] as const).map((gateway) => (
                                <button
                                    key={gateway}
                                    type="button"
                                    onClick={() => handlePaymentGatewaySelect(gateway)}
                                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left ${
                                        formData.paymentGateway === gateway
                                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-emerald-300'
                                    }`}
                                >
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white capitalize">
                                            {gateway === 'pay0' ? 'Pay0' : 'Trustope'}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                            {gateway === 'pay0'
                                                ? 'Uses Pay0 UPI checkout (api.pay0.shop)'
                                                : 'Uses Trustope UPI checkout'}
                                        </p>
                                    </div>
                                    {formData.paymentGateway === gateway && (
                                        <span className="text-emerald-600 font-bold text-sm">Active</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Withdrawal Notice + Toggle Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                            <Info className="w-5 h-5 text-indigo-500" />
                            Withdrawal Settings
                        </h2>

                        {/* Global Withdrawal Toggle */}
                        <div className={`flex items-center justify-between p-4 rounded-xl border-2 mb-4 transition-all ${
                            formData.withdrawalEnabled
                                ? 'border-green-200 bg-green-50 dark:bg-green-900/10 dark:border-green-800'
                                : 'border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-800'
                        }`}>
                            <div>
                                <p className="font-semibold text-gray-900 dark:text-white text-sm">Withdrawals</p>
                                <p className={`text-xs font-medium mt-0.5 ${
                                    formData.withdrawalEnabled ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                }`}>
                                    {formData.withdrawalEnabled ? '✅ Currently OPEN — users can withdraw' : '🔴 Currently CLOSED — withdrawals blocked'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleWithdrawalToggle}
                                className="focus:outline-none transition-transform hover:scale-105"
                                title={formData.withdrawalEnabled ? 'Click to disable withdrawals' : 'Click to enable withdrawals'}
                            >
                                {formData.withdrawalEnabled ? (
                                    <ToggleRight className="w-12 h-12 text-green-500" />
                                ) : (
                                    <ToggleLeft className="w-12 h-12 text-red-400" />
                                )}
                            </button>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">
                                Notice shown to user when withdrawals are disabled
                            </label>
                            <textarea
                                name="withdrawalNotice"
                                value={formData.withdrawalNotice}
                                onChange={handleInputChange}
                                placeholder="Enter withdrawal notice..."
                                rows={4}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Policies and Text Editors */}
                <div className="lg:col-span-2 space-y-8">
                    {/* About Us */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                            <Info className="w-5 h-5 text-indigo-500" />
                            About Us
                        </h2>
                        <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
                            <ReactQuill
                                theme="snow"
                                value={formData.aboutUs}
                                modules={quillModules}
                                onChange={handleAboutUsChange}
                                className="min-h-[200px]"
                            />
                        </div>
                    </div>

                    {/* Privacy Policy */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                            <Info className="w-5 h-5 text-indigo-500" />
                            Privacy Policy
                        </h2>
                        <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
                            <ReactQuill
                                theme="snow"
                                value={formData.privacyPolicy}
                                modules={quillModules}
                                onChange={handlePrivacyPolicyChange}
                                className="min-h-[200px]"
                            />
                        </div>
                    </div>

                    {/* Terms & Conditions */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                            <Info className="w-5 h-5 text-indigo-500" />
                            Terms & Conditions
                        </h2>
                        <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
                            <ReactQuill
                                theme="snow"
                                value={formData.termsCondition}
                                modules={quillModules}
                                onChange={handleTermsConditionChange}
                                className="min-h-[200px]"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .ql-container {
                    min-height: 200px;
                    font-family: inherit;
                    font-size: 1rem;
                }
                .ql-editor {
                    min-height: 200px;
                }
                .dark .ql-toolbar {
                    background-color: #1f2937;
                    border-color: #374151;
                }
                .dark .ql-container {
                    border-color: #374151;
                    color: #f3f4f6;
                }
                .dark .ql-stroke {
                    stroke: #9ca3af;
                }
                .dark .ql-fill {
                    fill: #9ca3af;
                }
                .dark .ql-picker {
                    color: #9ca3af;
                }
                .dark .ql-snow .ql-picker-options {
                    background-color: #374151;
                    border-color: #4b5563;
                }
            `}} />
        </form>
    );
}
