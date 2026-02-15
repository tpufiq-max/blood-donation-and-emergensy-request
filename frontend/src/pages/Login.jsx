import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!email || !password) return alert("Enter credentials");

    navigate("/dashboard"); 
  };

  return (
    <div style={{ width: "100%", height: "100vh", display:"flex", justifyContent:"center", alignItems:"center" }}>
      <div style={{ background:"white", padding:"30px", borderRadius:"10px", width:"350px" }}>
        <h2>Login</h2>
        <input type="email" placeholder="Email" value={email}
          onChange={(e)=>setEmail(e.target.value)} style={{ width:"100%", padding:"10px", margin:"10px 0" }} />
        <input type="password" placeholder="Password" value={password}
          onChange={(e)=>setPassword(e.target.value)} style={{ width:"100%", padding:"10px", margin:"10px 0" }} />
        <button onClick={handleLogin} style={{ width:"100%", padding:"10px", background:"#4a90e2", color:"white" }}>
          Login
        </button>
      </div>
    </div>
  );
}
