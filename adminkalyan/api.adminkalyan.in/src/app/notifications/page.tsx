"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";
import { Bell, Send, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function NotificationsPage() {
    const { token } = useAuth();
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSendNotification = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim() || !message.trim()) {
            toast.error("Please fill in all fields.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/notifications/send`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: title.trim(),
                    message: message.trim(),
                }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success("Notification sent successfully!");
                setTitle("");
                setMessage("");
            } else {
                toast.error(data.message || "Failed to send notification.");
            }
        } catch (error) {
            console.error("Error sending notification:", error);
            toast.error("Something went wrong!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header Section */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                            <Bell className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                            Send Notification
                        </h1>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 pl-14">
                        Send push notifications to all registered users instantly.
                    </p>
                </div>
            </div>

            {/* Form Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 sm:p-8">
                    <form onSubmit={handleSendNotification} className="space-y-6">
                        {/* Title Input */}
                        <div className="space-y-2">
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Notification Title
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    id="title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Enter notification title (e.g., Special Offer!)"
                                    className="block w-full px-4 py-3 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none"
                                    required
                                    maxLength={100}
                                />
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                    <span className="text-xs text-gray-400 font-medium">
                                        {title.length}/100
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Message Textarea */}
                        <div className="space-y-2">
                            <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Notification Message
                            </label>
                            <div className="relative">
                                <textarea
                                    id="message"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Type your message here..."
                                    rows={5}
                                    className="block w-full px-4 py-3 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none resize-y"
                                    required
                                    maxLength={500}
                                />
                                <div className="absolute bottom-4 right-4 flex items-center pointer-events-none">
                                    <span className="text-xs text-gray-400 font-medium bg-gray-50/80 dark:bg-gray-900/80 px-2 py-1 rounded-md backdrop-blur-sm">
                                        {message.length}/500
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-4 flex items-center justify-end gap-4 border-t border-gray-100 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => {
                                    setTitle("");
                                    setMessage("");
                                }}
                                disabled={loading || (!title && !message)}
                                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Clear
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !title.trim() || !message.trim()}
                                className="group relative flex items-center gap-2 px-8 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-xl overflow-hidden transition-all hover:bg-indigo-700 shadow-md shadow-indigo-600/20 disabled:opacity-70 disabled:cursor-not-allowed focus:ring-4 focus:ring-indigo-500/30"
                            >
                                {/* Button Hover Effect */}
                                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />

                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Sending...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                                        <span>Send Notification</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 rounded-2xl p-4 sm:p-6 flex gap-4">
                <div className="shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                </div>
                <div>
                    <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">
                        Important Note
                    </h4>
                    <p className="text-sm text-blue-800 dark:text-blue-400/80 leading-relaxed">
                        Notifications sent from here will be delivered instantly to all registered users via Firebase Cloud Messaging (FCM). Ensure your messages are clear and contain no spelling errors. Users who have disabled notifications on their devices will not receive them.
                    </p>
                </div>
            </div>
        </div>
    );
}
