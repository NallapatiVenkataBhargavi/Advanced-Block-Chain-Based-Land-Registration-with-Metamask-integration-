import { BrowserProvider, Contract } from "ethers";
import contractJson from "./LandRegistry.json";

const CONTRACT_ADDRESS = "0x3cE842Ffcd7Eb14248A25562F3f5FF5FcfD804F7";
const ABI = contractJson.abi ?? contractJson;

let contractInstance = null;

export async function getContract() {
  try {
    if (contractInstance) return contractInstance;

    if (!window.ethereum) {
      alert("Please install MetaMask");
      return null;
    }

    const provider = new BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    contractInstance = new Contract(CONTRACT_ADDRESS, ABI, signer);
    return contractInstance;
  } catch (err) {
    console.error("Error connecting to contract:", err);
    return null;
  }
}
