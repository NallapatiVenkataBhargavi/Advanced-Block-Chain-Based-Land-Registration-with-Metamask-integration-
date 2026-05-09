import { useState } from "react";
import { getContract } from "../blockchain";
import { ethers } from "ethers";
import { toast } from "react-toastify";
import jsPDF from "jspdf";

export default function Transfer() {
  const [form, setForm] = useState({
    landId: "",
    newOwner: "",
    newOwnerName: "",
    reason: "",
    amount: "",
    remarks: "",
  });

  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function transferLand() {
    const { landId, newOwner, newOwnerName, reason, amount } = form;

    if (!landId || !newOwner || !newOwnerName || !reason) {
      return toast.error("Please fill all required fields");
    }

    if (!ethers.isAddress(newOwner)) {
      return toast.error("Invalid wallet address");
    }

    try {
      setLoading(true);

      if (!window.ethereum) {
        return toast.error("MetaMask not installed");
      }

      await window.ethereum.request({ method: "eth_requestAccounts" });

      const contract = await getContract();

      // 🔧 Minimal fix: BigInt + gasLimit
      const tx = await contract.transferLand(
        BigInt(landId),
        newOwner,
        newOwnerName,
        reason,
        amount ? BigInt(amount) : 0n,
        { gasLimit: 3000000 }
      );

      await tx.wait();
      toast.success("Land transferred successfully!");

      // PDF (unchanged behavior)
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("Land Transfer Certificate", 20, 20);
      doc.setFontSize(12);
      doc.text(`Land ID: ${landId}`, 20, 40);
      doc.text(`New Owner Name: ${newOwnerName}`, 20, 50);
      doc.text(`New Owner Wallet: ${newOwner}`, 20, 60);
      doc.text(`Transfer Reason: ${reason}`, 20, 70);
      doc.text(`Transfer Amount: ₹${amount || 0}`, 20, 80);
      doc.text(`Timestamp: ${new Date().toLocaleString()}`, 20, 90);
      doc.save(`LandTransfer_${landId}.pdf`);

      setForm({
        landId: "",
        newOwner: "",
        newOwnerName: "",
        reason: "",
        amount: "",
        remarks: "",
      });
    } catch (err) {
      console.error(err);
      toast.error(
        err.reason ||
        "Transfer failed (ensure you are the owner & land is verified)"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass form-box">
      <h2>Transfer Land Ownership</h2>

      <div className="grid">
        <input type="number" name="landId" placeholder="Land ID" value={form.landId} onChange={handleChange} />
        <input type="text" name="newOwner" placeholder="New Owner Wallet Address" value={form.newOwner} onChange={handleChange} />
        <input type="text" name="newOwnerName" placeholder="New Owner Full Name" value={form.newOwnerName} onChange={handleChange} />

        <select name="reason" value={form.reason} onChange={handleChange}>
          <option value="">Select Transfer Reason</option>
          <option value="Sale">Sale</option>
          <option value="Gift">Gift</option>
          <option value="Inheritance">Inheritance</option>
          <option value="Government Transfer">Government Transfer</option>
        </select>

        <input type="number" name="amount" placeholder="Sale Amount (optional)" value={form.amount} onChange={handleChange} />
        <textarea name="remarks" placeholder="Remarks (off-chain)" value={form.remarks} onChange={handleChange} />
      </div>

      <button className="primary-btn" onClick={transferLand} disabled={loading}>
        {loading ? "Processing..." : "Transfer Ownership"}
      </button>
    </div>
  );
}
