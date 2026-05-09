import { useEffect, useState } from "react";
import { getContract } from "../blockchain";
import { toast } from "react-toastify";
import jsPDF from "jspdf";

export default function Dashboard() {
  const [lands, setLands] = useState([]);
  const [account, setAccount] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    loadDashboard();
    subscribeToEvents();

    // update account if user switches MetaMask accounts
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => {
        loadDashboard();
      });
    }

    return async () => {
      const contract = await getContract();
      if (contract) contract.removeAllListeners();
    };
  }, []);

  async function loadDashboard() {
    try {
      const contract = await getContract();
      if (!contract || !contract.runner) return;

      const userAddress = await contract.runner.getAddress();
      setAccount(userAddress);

      const username = localStorage.getItem("username") || userAddress;
      setUsername(username);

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
      console.error("Error loading dashboard:", err);
      toast.error("Failed to load dashboard");
    }
  }

  async function subscribeToEvents() {
    const contract = await getContract();
    if (!contract) return;

    const reload = () => loadDashboard();
    contract.on("LandTransferred", reload);
    contract.on("LandVerified", reload);
    contract.on("LandRegistered", reload);
    contract.on("LandRevoked", reload);
  }

  function generatePDF(l) {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Land Ownership Certificate", 20, 20);
    doc.text(`Land ID: ${l.id}`, 20, 40);
    doc.text(`Owner Name: ${l.ownerName}`, 20, 50);
    doc.text(`Owner Wallet: ${l.owner}`, 20, 60);
    doc.text(`Location: ${l.location}`, 20, 70);
    doc.text(`Survey No: ${l.surveyNo}`, 20, 80);
    doc.text(`Area: ${l.area} sq.ft`, 20, 90);
    doc.text(`Price: ₹${l.price}`, 20, 100);
    doc.text(`Status: ${l.revoked ? "Revoked " : l.verified ? "Verified " : "Pending "}`, 20, 110);
    doc.save(`Land_${l.surveyNo}.pdf`);
    toast.success("PDF generated!");
  }

  return (
    <div className="glass">
      <h2> Dashboard</h2>
      <p><b>User:</b> {username}</p>
      <p><b>Wallet:</b> {account ? `${account.slice(0,6)}...${account.slice(-4)}` : "Not connected"}</p>
      <hr />

      {lands.length === 0 && <p>No lands registered yet.</p>}

      {lands.map((l) => (
        <div key={l.id} className="card">
          <h3>Land #{l.id}</h3>
          <p><b>Owner Name:</b> {l.ownerName}</p>
          <p><b>Owner Wallet:</b> {l.owner}</p>
          <p><b>Location:</b> {l.location}</p>
          <p><b>Survey No:</b> {l.surveyNo}</p>
          <p><b>Area:</b> {l.area} sq.ft</p>
          <p><b>Price:</b> ₹{l.price}</p>
          <p><b>Status:</b> {l.revoked ? " Revoked" : l.verified ? " Verified" : " Pending"}</p>
          <button onClick={() => generatePDF(l)}>Download Certificate</button>
        </div>
      ))}
    </div>
  );
}
