"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

export default function MainSettingsPage() {
  const { token } = useAuth();
  const [bank, setBank] = useState({ accountHolderName: "", accountNumber: "", ifscCode: "" });
  const [appLink, setAppLink] = useState({ appLink: "", shareMessage: "" });
  const [upi, setUpi] = useState({ googlePay: "", phonePe: "", other: "" });
  const [maint, setMaint] = useState({ message: "", enabled: false });
  const [limits, setLimits] = useState({
    minDeposit: 100,
    maxDeposit: 1000000,
    minWithdrawal: 500,
    maxWithdrawal: 100000,
    minTransfer: 100,
    maxTransfer: 100000,
    minBid: 10,
    maxBid: 500000,
    welcomeBonus: 4,
    withdrawOpenTime: "09:00",
    withdrawCloseTime: "14:00",
    globalBetting: true,
  });
  const [paymentGateway, setPaymentGateway] = useState<"trustope" | "pay0">("trustope");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/company`, { headers: authHeaders })
      .then((r) => r.json())
      .then((json) => {
        const d = json?.data;
        if (!d) return;
        if (d.bankDetails) setBank({ ...bank, ...d.bankDetails });
        setAppLink({ appLink: d.appLink || d.webUrl || "", shareMessage: d.shareMessage || "" });
        if (d.upiIds) setUpi({ ...upi, ...d.upiIds });
        if (d.maintenance) setMaint({ ...maint, ...d.maintenance });
        if (d.limits) setLimits({ ...limits, ...d.limits });
        if (d.paymentGateway) setPaymentGateway(d.paymentGateway === "pay0" ? "pay0" : "trustope");
      })
      .catch(() => {});
  }, [token]);

  const saveSection = async (payload: Record<string, unknown>, label: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/company`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) toast.success(`${label} saved`);
      else toast.error(json.message || "Failed to save");
    } catch {
      toast.error("Error saving settings");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Add Bank Details */}
        <div className="ref-card p-6">
          <h4 className="text-[15px] font-bold text-[#242934] mb-4">Add Bank Details</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveSection({ bankDetails: bank }, "Bank Details");
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Account Holder Name</label>
              <input
                type="text"
                value={bank.accountHolderName}
                onChange={(e) => setBank({ ...bank, accountHolderName: e.target.value })}
                placeholder="Enter Account Holder Name"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Account Number</label>
              <input
                type="text"
                value={bank.accountNumber}
                onChange={(e) => setBank({ ...bank, accountNumber: e.target.value })}
                placeholder="Enter Account Number"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">IFSC Code</label>
              <input
                type="text"
                value={bank.ifscCode}
                onChange={(e) => setBank({ ...bank, ifscCode: e.target.value })}
                placeholder="Enter IFSC Code"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <button type="submit" className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] px-5 py-2 rounded">
              Submit
            </button>
          </form>
        </div>

        {/* 2. Add App Link */}
        <div className="ref-card p-6">
          <h4 className="text-[15px] font-bold text-[#242934] mb-4">Add App Link</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveSection({ appLink: appLink.appLink, webUrl: appLink.appLink, shareMessage: appLink.shareMessage }, "App Link");
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">App Link</label>
              <input
                type="text"
                value={appLink.appLink}
                onChange={(e) => setAppLink({ ...appLink, appLink: e.target.value })}
                placeholder="Enter APP Link"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Share Message</label>
              <textarea
                rows={4}
                value={appLink.shareMessage}
                onChange={(e) => setAppLink({ ...appLink, shareMessage: e.target.value })}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <button type="submit" className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] px-5 py-2 rounded">
              Submit
            </button>
          </form>
        </div>

        {/* 3. Add UPI ID */}
        <div className="ref-card p-6">
          <h4 className="text-[15px] font-bold text-[#242934] mb-4">Add UPI ID</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveSection({ upiIds: upi, paymentGateway }, "UPI & Gateway Settings");
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Google UPI Payment Id</label>
              <input
                type="text"
                value={upi.googlePay}
                onChange={(e) => setUpi({ ...upi, googlePay: e.target.value })}
                placeholder="Enter google upi payment id"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Phone Pe UPI Payment Id</label>
              <input
                type="text"
                value={upi.phonePe}
                onChange={(e) => setUpi({ ...upi, phonePe: e.target.value })}
                placeholder="Enter phonepay upi payment id"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Other UPI Payment Id</label>
              <input
                type="text"
                value={upi.other}
                onChange={(e) => setUpi({ ...upi, other: e.target.value })}
                placeholder="Enter upi payment id"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Active Auto Deposit Gateway</label>
              <select
                value={paymentGateway}
                onChange={(e) => setPaymentGateway(e.target.value === "pay0" ? "pay0" : "trustope")}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              >
                <option value="trustope">Trustope</option>
                <option value="pay0">Pay0</option>
              </select>
            </div>
            <button type="submit" className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] px-5 py-2 rounded">
              Submit
            </button>
          </form>
        </div>

        {/* 4. App Maintainence */}
        <div className="ref-card p-6">
          <h4 className="text-[15px] font-bold text-[#242934] mb-4">App Maintainence</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveSection({ maintenance: maint }, "App Maintenance");
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Share Message</label>
              <textarea
                rows={4}
                value={maint.message}
                onChange={(e) => setMaint({ ...maint, message: e.target.value })}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <label className="inline-flex items-center gap-2.5 text-[13px] text-[#495057] cursor-pointer">
              <input
                type="checkbox"
                checked={maint.enabled}
                onChange={(e) => setMaint({ ...maint, enabled: e.target.checked })}
                className="h-4 w-4 accent-[#0a70f2]"
              />
              Show Msg (ON/OFF)
            </label>
            <div>
              <button type="submit" className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] px-5 py-2 rounded">
                Submit
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 5. Add Value's */}
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">Add Value&apos;s</h4>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection({ limits, withdrawalEnabled: limits.globalBetting }, "Limits & Values");
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Minimum Deposite</label>
              <input
                type="number"
                value={limits.minDeposit}
                onChange={(e) => setLimits({ ...limits, minDeposit: Number(e.target.value) })}
                placeholder="Enter Min. Deposite Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Maximum Deposite</label>
              <input
                type="number"
                value={limits.maxDeposit}
                onChange={(e) => setLimits({ ...limits, maxDeposit: Number(e.target.value) })}
                placeholder="Enter Max Deposite Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Minimum Withdrawal</label>
              <input
                type="number"
                value={limits.minWithdrawal}
                onChange={(e) => setLimits({ ...limits, minWithdrawal: Number(e.target.value) })}
                placeholder="Enter Min Withdrawal Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Maximum Withdrawal</label>
              <input
                type="number"
                value={limits.maxWithdrawal}
                onChange={(e) => setLimits({ ...limits, maxWithdrawal: Number(e.target.value) })}
                placeholder="Enter Max Withdrawal Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Minimum Transfer</label>
              <input
                type="number"
                value={limits.minTransfer}
                onChange={(e) => setLimits({ ...limits, minTransfer: Number(e.target.value) })}
                placeholder="Enter Min Transfer Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Maximum Transfer</label>
              <input
                type="number"
                value={limits.maxTransfer}
                onChange={(e) => setLimits({ ...limits, maxTransfer: Number(e.target.value) })}
                placeholder="Enter Max Transfer Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Minimum Bid Amount</label>
              <input
                type="number"
                value={limits.minBid}
                onChange={(e) => setLimits({ ...limits, minBid: Number(e.target.value) })}
                placeholder="Enter Min Bid Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Maximum Bid Amount</label>
              <input
                type="number"
                value={limits.maxBid}
                onChange={(e) => setLimits({ ...limits, maxBid: Number(e.target.value) })}
                placeholder="Enter Max Bid Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Welcome Bonus</label>
              <input
                type="number"
                value={limits.welcomeBonus}
                onChange={(e) => setLimits({ ...limits, welcomeBonus: Number(e.target.value) })}
                placeholder="Enter Welcome Bonus Amount"
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Withdraw Open Time</label>
              <input
                type="time"
                value={limits.withdrawOpenTime}
                onChange={(e) => setLimits({ ...limits, withdrawOpenTime: e.target.value })}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Withdraw Close Time</label>
              <input
                type="time"
                value={limits.withdrawCloseTime}
                onChange={(e) => setLimits({ ...limits, withdrawCloseTime: e.target.value })}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-[13px] text-[#495057] pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={limits.globalBetting}
                onChange={(e) => setLimits({ ...limits, globalBetting: e.target.checked })}
                className="h-4 w-4 accent-[#0a70f2]"
              />
              Global Batting
            </label>
          </div>

          <button type="submit" className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] px-5 py-2 rounded">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
