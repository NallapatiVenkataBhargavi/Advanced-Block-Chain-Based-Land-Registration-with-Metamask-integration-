import { useState } from "react";
import { getContract } from "../blockchain";
import { toast } from "react-toastify";
import jsPDF from "jspdf";

export default function RegisterLand() {
  const [data, setData] = useState({
    owner: "",
    location: "",
    survey: "",
    area: "",
    price: ""
  });

  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setData({ ...data, [e.target.name]: e.target.value });
  }

  async function submit() {
    const { owner, location, survey, area, price } = data;

    if (!owner || !location || !survey || !area || !price) {
      return toast.error("Fill all fields");
    }

    setLoading(true);
    try {
      const contract = await getContract();

      // 🔧 Minimal fix: BigInt + gasLimit (NO logic change)
      const tx = await contract.registerLand(
        owner,
        location,
        survey,
        BigInt(area),
        BigInt(price),
        { gasLimit: 3000000 }
      );

      await tx.wait();
      toast.success("Land Registered!");

      // 📄 PDF generation (syntax-fixed, same content)
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("Land Registration Certificate", 20, 20);
      doc.text(`Owner: ${owner}`, 20, 40);
      doc.text(`Location: ${location}`, 20, 50);
      doc.text(`Survey No: ${survey}`, 20, 60);
      doc.text(`Area: ${area} sq.ft`, 20, 70);
      doc.text(`Price: ₹${price}`, 20, 80);
      doc.save(`Land_${survey}.pdf`);

      // reset form (unchanged behavior)
      setData({ owner: "", location: "", survey: "", area: "", price: "" });

    } catch (err) {
      console.error(err);
      toast.error("Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass form-box">
      <h2>Register Land</h2>

      <div className="grid">
        <input
          name="owner"
          placeholder="Owner Name"
          value={data.owner}
          onChange={handleChange}
        />
        <input
          name="location"
          placeholder="Location"
          value={data.location}
          onChange={handleChange}
        />
        <input
          name="survey"
          placeholder="Survey Number"
          value={data.survey}
          onChange={handleChange}
        />
        <input
          name="area"
          type="number"
          placeholder="Area (sq.ft)"
          value={data.area}
          onChange={handleChange}
        />
        <input
          name="price"
          type="number"
          placeholder="Price"
          value={data.price}
          onChange={handleChange}
        />
      </div>

      <button
        className="primary-btn"
        onClick={submit}
        disabled={loading}
      >
        {loading ? "Processing..." : "Register Land"}
      </button>
    </div>
  );
}
