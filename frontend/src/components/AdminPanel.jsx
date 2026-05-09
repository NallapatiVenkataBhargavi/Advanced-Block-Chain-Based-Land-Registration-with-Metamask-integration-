import { useEffect, useState } from "react";
import { getContract } from "../blockchain";
import { toast } from "react-toastify";

export default function AdminPanel() {
  const [lands, setLands] = useState([]);

  useEffect(() => {
    loadLands();
    subscribeToEvents();

    return async () => {
      const contract = await getContract();
      if (contract) contract.removeAllListeners();
    };
  }, []);

  async function loadLands() {
    try {
      const contract = await getContract();
      const count = await contract.landCount();
      const temp = [];

      for (let i = 1; i <= Number(count); i++) {
        const l = await contract.getLand(i);
        temp.push({
          id: Number(l.id),
          owner: l.owner,
          ownerName: l.ownerName,
          location: l.location,
          surveyNo: l.surveyNo,
          area: l.area,
          price: Number(l.price),
          verified: l.verified,
          revoked: l.revoked,
        });
      }
      setLands(temp);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load lands");
    }
  }

  async function verifyLand(id) {
    try {
      const contract = await getContract();
      const tx = await contract.verifyLand(
        BigInt(id),
        { gasLimit: 200000 }
      );
      await tx.wait();
      toast.success(`Land #${id} verified!`);
      loadLands();
    } catch (err) {
      console.error(err);
      toast.error("Only admin can verify land");
    }
  }

  function getStatus(l) {
    return l.revoked ? "Revoked" : l.verified ? "Verified" : "Pending";
  }

  async function subscribeToEvents() {
    const contract = await getContract();
    if (!contract) return;
    contract.on("LandRegistered", loadLands);
    contract.on("LandVerified", loadLands);
    contract.on("LandRevoked", loadLands);
  }

  return (
    <div className="glass">
      <h2>Admin Panel</h2>

      {lands.length === 0 && <p>No lands registered yet.</p>}

      {lands.map((l) => (
        <div key={l.id} className="card">
          <h3>Land #{l.id}</h3>
          <p><b>Owner:</b> {l.ownerName} ({l.owner.slice(0,6)}...{l.owner.slice(-4)})</p>
          <p><b>Location:</b> {l.location}</p>
          <p><b>Survey No:</b> {l.surveyNo}</p>
          <p><b>Area:</b> {l.area} sq.ft</p>
          <p><b>Price:</b> ₹{l.price}</p>
          <p><b>Status:</b> {getStatus(l)}</p>

          {!l.verified && !l.revoked && (
            <button className="primary-btn" onClick={() => verifyLand(l.id)}>
              ✅ Verify
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
