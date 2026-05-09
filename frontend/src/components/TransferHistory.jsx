import { useEffect, useState } from "react";
import { getContract } from "../blockchain";
import { toast } from "react-toastify";

export default function TransferHistory() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const contract = await getContract();
      if (!contract) return;

      const filter = contract.filters.LandTransferred();
      const logs = await contract.queryFilter(filter, 0, "latest");

      const history = logs
        .map((log) => {
          const args = log.args;

          return {
            landId: Number(args[0]),
            oldOwner: args[1],
            newOwner: args[2],
            newOwnerName: args[3],
            reason: args[4],
            amount: Number(args[5]),
            timestamp: Number(args[6]),
            txHash: log.transactionHash,
          };
        })
        .reverse();

      setEvents(history);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load transfer history");
    }
  }

  return (
    <div className="glass">
      <h2>Land Transfer History</h2>

      {events.length === 0 && <p>No transfers yet.</p>}

      {events.map((e, idx) => (
        <div key={idx} className="card">
          <p><b>Land ID:</b> {e.landId}</p>

          <p>
            <b>From:</b>{" "}
            {e.oldOwner
              ? `${e.oldOwner.slice(0, 6)}...${e.oldOwner.slice(-4)}`
              : "N/A"}
          </p>

          <p>
            <b>To:</b>{" "}
            {e.newOwner
              ? `${e.newOwner.slice(0, 6)}...${e.newOwner.slice(-4)}`
              : "N/A"}
          </p>

          <p><b>New Owner Name:</b> {e.newOwnerName}</p>
          <p><b>Reason:</b> {e.reason}</p>
          <p><b>Amount:</b> ₹{e.amount}</p>

          <p>
            <b>Tx Hash:</b>{" "}
            {e.txHash.slice(0, 10)}...{e.txHash.slice(-10)}
          </p>

          <p>
            <b>Date:</b>{" "}
            {new Date(e.timestamp * 1000).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}
