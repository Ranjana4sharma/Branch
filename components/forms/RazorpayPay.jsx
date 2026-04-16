"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error("Failed to load Razorpay"));
    document.body.appendChild(s);
  });
}

export function RazorpayPay({ courseId, amountLabel, onSuccess }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const pay = async () => {
    setErr("");
    setBusy(true);
    try {
      await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ courseId }),
      });
      const raw = await res.text();
      let data = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(raw?.slice(0, 120) || `Order failed (${res.status})`);
      }
      if (!res.ok) {
        const msg = [data.error, data.details].filter(Boolean).join(" — ");
        throw new Error(msg || "Order failed");
      }
      if (!data.key || !data.orderId) {
        throw new Error("Invalid order response from server");
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "Branch LMS",
        description: data.courseTitle,
        order_id: data.orderId,
        handler: async function (response) {
          const v = await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              courseId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const vr = await v.json();
          if (!v.ok) throw new Error(vr.error || "Verify failed");
          onSuccess?.();
        },
        theme: { color: "#6366f1" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) {
      setErr(e.message || "Payment error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      {err && <p className="text-sm text-red-500">{err}</p>}
      <Button type="button" disabled={busy} onClick={pay}>
        {busy ? "Processing…" : `Unlock — ${amountLabel}`}
      </Button>
    </div>
  );
}
