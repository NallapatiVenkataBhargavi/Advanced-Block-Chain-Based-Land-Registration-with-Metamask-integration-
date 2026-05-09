import { useEffect, useState } from "react";
import { getContract } from "../blockchain";
import { Bar, Line } from "react-chartjs-2";
import { toast } from "react-toastify";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function Stats() {
  const [lands, setLands] = useState([]);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const contract = await getContract();
      const count = await contract.landCount();
      const temp = [];
      for (let i = 1; i <= Number(count); i++) {
        const l = await contract.getLand(i);
        temp.push(l);
      }
      setLands(temp);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load stats");
    }
  }

  const verified = lands.filter((l) => l.verified).length;
  const pending = lands.filter((l) => !l.verified && !l.revoked).length;
  const revoked = lands.filter((l) => l.revoked).length;

  const data = {
    labels: ["Verified", "Pending", "Revoked"],
    datasets: [
      {
        label: "Land Status",
        data: [verified, pending, revoked],
        backgroundColor: ["#4caf50", "#ffc107", "#f44336"],
      },
    ],
  };

  const options = { responsive: true, plugins: { legend: { position: "top" } } };

  return (
    <div className="glass">
      <h2>Land Statistics</h2>
      <Bar data={data} options={options} />
    </div>
  );
}
