import React from "react";
import { useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ABI } from "./config/contract";
import { CONTRACT_ADDRESS } from "./config/contract";

export default function App(){
  const [account,setAccount] = useState(null);
  const [amount,setAmount] = useState("");
  const [txId,setTxId] = useState("");
  const[seller,setSeller] = useState("");
  const [transactions,setTransactions] = useState([]);
  const [loading,setLoading] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      return alert("Install MetaMask");
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);

      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      setAccount(address);
    } catch (err) {
      console.error(err);
    }
  };

  const getContract = async () => {
    const provider = new ethers.BrowserProvider(window.ethereum);

    const signer = await provider.getSigner();
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      signer
    );

    return contract;
  };

  const createTransactions = async () => {
    try {
      if (!ethers.isAddress(seller)) {
        return alert("Invalid seller address");
      }

      setLoading(true);
      const contract = await getContract();

      const cleanAddress = ethers.getAddress(seller);

      const tx = await contract.createTransaction(cleanAddress, {
        value: ethers.parseEther(amount),
      });

      await tx.wait();
      alert("Transaction created");

      fetchTransactions();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelivery = async()=>{
    try{

      if (txId === "" || txId === null || txId === undefined) {
        return alert("Enter valid Transaction ID");
      }
      setLoading(true);

      const contract = await getContract();

      const tx = await contract.confirmDelivery(txId);
      await tx.wait();

      alert("funds released");
      fetchTransactions();
    }catch(err){
      console.error(err);
    }finally{
      setLoading(false);
    }
  };

  const fetchTransactions = async()=>{
    try{
      const contract = await getContract();
      const count = await contract.transactionCount();

      let temp = [];

      for(let i=0;i<count;i++){
        const tx = await contract.transactions(i);

        temp.push({
          id:i,
          buyer:tx.buyer,
          seller:tx.seller,
          amount:ethers.formatEther(tx.amount),
          state:tx.state
        });
      }
      setTransactions(temp);
    }catch(err){
      console.error(err)
    }
  };

  const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  borderRadius: "6px",
  border: "1px solid #334155",
  background: "#0f172a",
  color: "#fff"
};

const btnPrimary = {
  padding: "10px 15px",
  background: "#3b82f6",
  border: "none",
  borderRadius: "6px",
  color: "#fff",
  cursor: "pointer",
  marginTop: "10px"
};

const btnSecondary = {
  padding: "10px 15px",
  background: "#64748b",
  border: "none",
  borderRadius: "6px",
  color: "#fff",
  cursor: "pointer"
};

const btnSuccess = {
  padding: "10px 15px",
  background: "#22c55e",
  border: "none",
  borderRadius: "6px",
  color: "#000",
  cursor: "pointer",
  marginTop: "10px"
};

const Divider = () => (
  <hr style={{ margin: "25px 0", borderColor: "#334155" }} />
);

const SectionTitle = ({ title }) => (
  <h2 style={{ marginBottom: "10px", fontSize: "20px" }}>{title}</h2>
);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f172a",
      color: "#e2e8f0",
      padding: "30px",
      fontFamily: "Segoe UI, sans-serif"
    }}>
      <div style={{
        maxWidth: "900px",
        margin: "0 auto",
        background: "#1e293b",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.3)"
      }}>
        
        {/* Header */}
        <h1 style={{ fontSize: "28px", marginBottom: "10px" }}>
          🚀 TrustChain Escrow
        </h1>

        {/* Wallet */}
        {!account ? (
          <button
            onClick={connectWallet}
            style={btnPrimary}
          >
            Connect Wallet
          </button>
        ) : (
          <p style={{ color: "#22c55e", wordBreak: "break-all" }}>
            ✅ Connected: {account}
          </p>
        )}

        <Divider />

        {/* Create Transaction */}
        <SectionTitle title="Create Transaction" />

        <input
          placeholder="Seller Address"
          value={seller}
          onChange={(e) => setSeller(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="Amount (ETH)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={createTransactions}
          disabled={loading}
          style={btnPrimary}
        >
          {loading ? "Processing..." : "Send ETH"}
        </button>

        <Divider />

        {/* Confirm Delivery */}
        <SectionTitle title="Confirm Delivery" />

        <input
          placeholder="Transaction ID"
          value={txId}
          onChange={(e) => setTxId(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={confirmDelivery}
          disabled={loading}
          style={btnSuccess}
        >
          Confirm Delivery
        </button>

        <Divider />

        {/* Transactions */}
        <SectionTitle title="Transactions" />

        <button onClick={fetchTransactions} style={btnSecondary}>
          Load Transactions
        </button>

        <div style={{ marginTop: "20px" }}>
          {transactions.length === 0 ? (
            <p style={{ opacity: 0.6 }}>No transactions yet</p>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                style={{
                  background: "#0f172a",
                  border: "1px solid #334155",
                  padding: "15px",
                  marginBottom: "15px",
                  borderRadius: "10px"
                }}
              >
                <p><b>ID:</b> {tx.id}</p>
                <p><b>Buyer:</b> {tx.buyer}</p>
                <p><b>Seller:</b> {tx.seller}</p>
                <p><b>Amount:</b> {tx.amount} ETH</p>

                <p>
                  <b>Status:</b>{" "}
                  <span style={{
                    padding: "4px 10px",
                    borderRadius: "6px",
                    background:
                      tx.state === 0 ? "#475569" :
                      tx.state === 1 ? "#facc15" :
                      tx.state === 2 ? "#22c55e" :
                      "#ef4444",
                    color: "#000",
                    fontWeight: "bold"
                  }}>
                    {tx.state === 0 && "Awaiting Payment"}
                    {tx.state === 1 && "Awaiting Delivery"}
                    {tx.state === 2 && "Complete"}
                    {tx.state === 3 && "Disputed"}
                  </span>
                </p>

                <button
                  onClick={() => confirmDelivery(tx.id)}
                  style={btnSuccess}
                >
                  Confirm (Quick)
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}