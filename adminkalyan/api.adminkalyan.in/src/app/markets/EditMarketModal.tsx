"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Save } from "lucide-react";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

interface Game {
    _id: string;
    name: string;
    isActive: boolean;
}

interface Market {
    _id: string;
    market_name: string;
    open_time: string;
    close_time: string;
    open_time_ist?: string;
    close_time_ist?: string;
    display_group?: string;
    games_allowed?: string[];
}

interface EditMarketModalProps {
    isOpen: boolean;
    onClose: () => void;
    market: Market | null;
    onUpdate: () => void;
}

// Helper to parse 24h "HH:mm" to { h: string, m: string, period: string }
const parseTime = (time24: string) => {
    if (!time24) return { h: "12", m: "00", period: "AM" };
    let [hour, minute] = time24.split(":");
    let h = parseInt(hour, 10);
    const period = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12; // Convert "00" to "12", "13" to "01", etc.
    return { h: String(h).padStart(2, "0"), m: (minute || "00").padStart(2, "0"), period };
};

// Helper to format { h: string, m: string, period: string } to 24h "HH:mm"
const formatTime24 = (h: string, m: string, period: string) => {
    let hour = parseInt(h, 10);
    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${m}`;
};

const TimePicker = ({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) => {
    const { h, m, period } = parseTime(value);

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {label}
            </label>
            <div className="flex items-center gap-1.5 p-1.5 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all">
                {/* Hours */}
                <select
                    value={h}
                    onChange={(e) => onChange(formatTime24(e.target.value, m, period))}
                    className="w-16 px-2 py-1.5 text-center bg-transparent focus:bg-white dark:focus:bg-gray-800 rounded-lg outline-none text-gray-900 dark:text-white font-medium appearance-none cursor-pointer transition-colors"
                >
                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map(hour => (
                        <option key={hour} value={hour}>{hour}</option>
                    ))}
                </select>

                <span className="text-gray-400 font-bold">:</span>

                {/* Minutes */}
                <select
                    value={m}
                    onChange={(e) => onChange(formatTime24(h, e.target.value, period))}
                    className="w-16 px-2 py-1.5 text-center bg-transparent focus:bg-white dark:focus:bg-gray-800 rounded-lg outline-none text-gray-900 dark:text-white font-medium appearance-none cursor-pointer transition-colors"
                >
                    {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map(minute => (
                        <option key={minute} value={minute}>{minute}</option>
                    ))}
                </select>

                {/* AM/PM */}
                <select
                    value={period}
                    onChange={(e) => onChange(formatTime24(h, m, e.target.value))}
                    className="w-16 ml-auto px-2 py-1.5 text-center bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 font-bold rounded-lg outline-none cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors appearance-none"
                >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                </select>
            </div>
        </div>
    );
};

export default function EditMarketModal({
    isOpen,
    onClose,
    market,
    onUpdate,
}: EditMarketModalProps) {
    const { token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [fetchingGames, setFetchingGames] = useState(false);
    const [games, setGames] = useState<Game[]>([]);

    const [editedOpenTime, setEditedOpenTime] = useState<string | null>(null);
    const [editedCloseTime, setEditedCloseTime] = useState<string | null>(null);
    const [gamesAllowed, setGamesAllowed] = useState<string[]>([]);
    const [displayGroup, setDisplayGroup] = useState<string>("home");

    useEffect(() => {
        if (isOpen && market) {
            setEditedOpenTime(null);
            setEditedCloseTime(null);
            setGamesAllowed(market.games_allowed || []);
            setDisplayGroup(market.display_group || "home");
            fetchGames();
        }
    }, [isOpen, market]);

    // Helper to safely format API time (which could be "HH:mm:ss" or Date string) to "HH:mm" map
    const formatTimeFromApi = (timeStr?: string) => {
        if (!timeStr) return "12:00";
        // If it looks like a Date string "YYYY-MM-DD HH:mm:ss"
        if (timeStr.includes(" ")) {
            const parts = timeStr.split(" ")[1];
            if (parts) return parts.substring(0, 5); // "HH:mm"
        }
        // If it's already "HH:mm" or "HH:mm:ss"
        if (timeStr.includes(":")) {
            return timeStr.substring(0, 5);
        }

        // Fallback Date parse
        const date = new Date(timeStr);
        if (!isNaN(date.getTime())) {
            const hh = String(date.getHours()).padStart(2, '0');
            const min = String(date.getMinutes()).padStart(2, '0');
            return `${hh}:${min}`;
        }

        return "12:00";
    };

    const fetchGames = async () => {
        setFetchingGames(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/games/all`, {
                headers: {
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (data.success) {
                setGames(data.data || []);
            }
        } catch (error) {
            console.error("Error fetching games:", error);
            toast.error("Failed to load games");
        } finally {
            setFetchingGames(false);
        }
    };

    const handleGameToggle = (gameId: string) => {
        setGamesAllowed((prev) =>
            prev.includes(gameId)
                ? prev.filter((id) => id !== gameId)
                : [...prev, gameId]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!market) return;

        const formatForApi = (timeStr: string) => {
            if (!timeStr) return "";
            const today = new Date();
            const yyyy = today.getFullYear();
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const dd = String(today.getDate()).padStart(2, '0');

            // Postman confirms backend expects exactly "YYYY-MM-DD HH:mm:00" string
            return `${yyyy}-${mm}-${dd} ${timeStr}:00`;
        }

        const openDisplay = formatTimeFromApi(market?.open_time_ist || market?.open_time);
        const closeDisplay = formatTimeFromApi(market?.close_time_ist || market?.close_time);

        setLoading(true);
        try {
            const submitData: Record<string, unknown> = {
                gamesAllowed: gamesAllowed,
                displayGroup: displayGroup,
                openTime: formatForApi(editedOpenTime !== null ? editedOpenTime : openDisplay),
                closeTime: formatForApi(editedCloseTime !== null ? editedCloseTime : closeDisplay),
            };

            console.log("MARKET UPDATE PAYLOAD:", submitData);

            const res = await fetch(`${API_BASE_URL}/admin/update-market/${market._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify(submitData),
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message || "Market updated successfully");
                onUpdate();
                handleClose();
            } else {
                toast.error(data.message || "Failed to update market");
            }
        } catch (error) {
            console.error("Error updating market:", error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setEditedOpenTime(null);
        setEditedCloseTime(null);
        setGamesAllowed([]);
        setDisplayGroup("home");
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Edit Market: <span className="text-indigo-600 dark:text-indigo-400">{market?.market_name}</span>
                    </h2>
                    <button
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-500 focus:outline-none"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-4">
                        <TimePicker
                            label="Open result declare time"
                            value={editedOpenTime !== null ? editedOpenTime : formatTimeFromApi(market?.open_time_ist || market?.open_time)}
                            onChange={setEditedOpenTime}
                        />
                        <TimePicker
                            label="Close result declare time"
                            value={editedCloseTime !== null ? editedCloseTime : formatTimeFromApi(market?.close_time_ist || market?.close_time)}
                            onChange={setEditedCloseTime}
                        />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 -mt-2">
                        When result is declared (not betting window). App stops bets {10} minutes before each time.
                    </p>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            App Screen
                        </label>
                        <select
                            value={displayGroup}
                            onChange={(e) => setDisplayGroup(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white"
                        >
                            <option value="home">Home (Matka / Market 1)</option>
                            <option value="disawar">Disawar (Satta / Market 2)</option>
                            <option value="starline">Starline</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white pb-2 border-b border-gray-100 dark:border-gray-700">
                            Allowed Games
                        </h3>
                        {fetchingGames ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                            </div>
                        ) : games.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No games available</p>
                        ) : (
                            <div className="space-y-3">
                                {games.map((game) => (
                                    <div
                                        key={game._id}
                                        className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                                    >
                                        <span className="font-medium text-gray-700 dark:text-gray-200">
                                            {game.name}
                                        </span>
                                        <label className="relative inline-flex cursor-pointer items-center">
                                            <input
                                                type="checkbox"
                                                className="peer sr-only"
                                                checked={gamesAllowed.includes(game._id)}
                                                onChange={() => handleGameToggle(game._id)}
                                            />
                                            <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-indigo-800"></div>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20"
                        >
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
