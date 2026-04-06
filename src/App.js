import { useEffect, useState } from "react";
import axios from "axios";
import io from "socket.io-client";

const API = "https://web-production-7cd8f.up.railway.app";

function Login({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const s = {
    wrap: { minHeight: "100vh", background: "#0d1117", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial" },
    box: { background: "#161b22", border: "1px solid #30363d", borderRadius: 10, padding: 40, width: 360 },
    logo: { fontSize: 24, fontWeight: "bold", color: "#58a6ff", textAlign: "center", marginBottom: 24 },
    tabs: { display: "flex", marginBottom: 24, borderBottom: "1px solid #30363d" },
    tab: (active) => ({ flex: 1, padding: "10px 0", background: "none", border: "none", color: active ? "#58a6ff" : "#8b949e", fontSize: 15, cursor: "pointer", borderBottom: active ? "2px solid #58a6ff" : "none" }),
    input: { width: "100%", background: "#0d1117", border: "1px solid #30363d", borderRadius: 6, color: "#e6edf3", padding: "10px 12px", fontSize: 15, boxSizing: "border-box", marginBottom: 12 },
    btn: { width: "100%", padding: 12, background: "#238636", border: "none", borderRadius: 6, color: "white", fontSize: 15, fontWeight: "bold", cursor: "pointer" },
    msg: (err) => ({ marginTop: 12, fontSize: 13, color: err ? "#f85149" : "#3fb950", textAlign: "center" }),
  };

  const submit = async () => {
    if (!username || !password) { setMsg("error:Nhập đầy đủ thông tin!"); return; }
    try {
      if (tab === "register") {
        await axios.post(`${API}/register`, { username, password });
        setMsg("ok:Đăng ký thành công! Hãy đăng nhập.");
        setTab("login");
      } else {
        const res = await axios.post(`${API}/login`, { username, password });
        onLogin(res.data);
      }
    } catch (e) {
      setMsg("error:" + (e.response?.data?.error || "Có lỗi xảy ra"));
    }
  };

  const isErr = msg.startsWith("error:");
  const msgText = msg.replace(/^(ok|error):/, "");

  return (
    <div style={s.wrap}>
      <div style={s.box}>
        <div style={s.logo}>🥩 Mini Exchange</div>
        <div style={s.tabs}>
          <button style={s.tab(tab === "login")} onClick={() => setTab("login")}>Đăng nhập</button>
          <button style={s.tab(tab === "register")} onClick={() => setTab("register")}>Đăng ký</button>
        </div>
        <input style={s.input} placeholder="Tên đăng nhập" value={username} onChange={e => setUsername(e.target.value)} />
        <input style={s.input} placeholder="Mật khẩu" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button style={s.btn} onClick={submit}>{tab === "login" ? "Đăng nhập" : "Đăng ký"}</button>
        {msg && <div style={s.msg(isErr)}>{msgText}</div>}
      </div>
    </div>
  );
}

function Exchange({ session, onLogout }) {
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");
  const [orderbook, setOrderbook] = useState([]);
  const [users, setUsers] = useState([]);
  const [trades, setTrades] = useState([]);
  const [msg, setMsg] = useState("");
  const socket = io(API);

  const load = async () => {
    const ob = await axios.get(`${API}/orderbook`);
    setOrderbook(ob.data.sells);
    const u = await axios.get(`${API}/users`);
    setUsers(u.data);
    const t = await axios.get(`${API}/trades`);
    setTrades(t.data);
  };

  useEffect(() => {
    load();
    socket.on("update", load);
    return () => socket.disconnect();
  }, []);

  const currentUser = users.find(u => u.id === session.user_id);

  const buy = async () => {
    if (!price || !qty) { setMsg("error:Nhập giá và số lượng!"); return; }
    await axios.post(`${API}/buy`, { user_id: session.user_id, product: "thit bo", price: Number(price), quantity: Number(qty) });
    setMsg("ok:Đặt lệnh MUA thành công!"); setPrice(""); setQty(""); load();
  };

  const sell = async () => {
    if (!price || !qty) { setMsg("error:Nhập giá và số lượng!"); return; }
    await axios.post(`${API}/sell`, { user_id: session.user_id, product: "thit bo", price: Number(price), quantity: Number(qty) });
    setMsg("ok:Đặt lệnh BÁN thành công!"); setPrice(""); setQty(""); load();
  };

  const s = {
    app: { minHeight: "100vh", background: "#0d1117", color: "#e6edf3", fontFamily: "Arial" },
    header: { background: "#161b22", borderBottom: "1px solid #30363d", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
    logo: { fontSize: 20, fontWeight: "bold", color: "#58a6ff" },
    userInfo: { fontSize: 14, color: "#8b949e" },
    logoutBtn: { marginLeft: 16, padding: "6px 14px", background: "none", border: "1px solid #30363d", borderRadius: 6, color: "#f85149", cursor: "pointer", fontSize: 13 },
    body: { padding: 24, maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 },
    card: { background: "#161b22", border: "1px solid #30363d", borderRadius: 8, padding: 20 },
    cardTitle: { fontSize: 12, color: "#8b949e", marginBottom: 16, textTransform: "uppercase", letterSpacing: 1 },
    input: { width: "100%", background: "#0d1117", border: "1px solid #30363d", borderRadius: 6, color: "#e6edf3", padding: "10px 12px", fontSize: 15, boxSizing: "border-box", marginBottom: 10 },
    btnBuy: { width: "48%", padding: "12px 0", background: "#1a7f37", border: "none", borderRadius: 6, color: "white", fontSize: 15, fontWeight: "bold", cursor: "pointer" },
    btnSell: { width: "48%", padding: "12px 0", background: "#b91c1c", border: "none", borderRadius: 6, color: "white", fontSize: 15, fontWeight: "bold", cursor: "pointer" },
    balance: { fontSize: 28, fontWeight: "bold", color: "#58a6ff", marginTop: 8 },
    table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
    th: { color: "#8b949e", textAlign: "left", padding: "6px 0", borderBottom: "1px solid #30363d", fontSize: 12 },
  };

  const isErr = msg.startsWith("error:");
  const msgText = msg.replace(/^(ok|error):/, "");

  return (
    <div style={s.app}>
      <div style={s.header}>
        <span style={s.logo}>🥩 Mini Exchange</span>
        <div>
          <span style={s.userInfo}>Xin chào, <b style={{ color: "#e6edf3" }}>{session.username}</b></span>
          <button style={s.logoutBtn} onClick={onLogout}>Đăng xuất</button>
        </div>
      </div>

      <div style={s.body}>
        <div style={s.card}>
          <div style={s.cardTitle}>Tài khoản của bạn</div>
          <div style={{ fontSize: 13, color: "#8b949e" }}>Số dư hiện tại</div>
          <div style={s.balance}>{currentUser ? Number(currentUser.balance).toLocaleString("vi-VN") + " đ" : "..."}</div>
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}>Đặt lệnh — Thịt Bò</div>
          <input style={s.input} placeholder="Giá (VD: 100000)" value={price} onChange={e => setPrice(e.target.value)} type="number" />
          <input style={s.input} placeholder="Số lượng (VD: 2)" value={qty} onChange={e => setQty(e.target.value)} type="number" />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button style={s.btnBuy} onClick={buy}>MUA</button>
            <button style={s.btnSell} onClick={sell}>BÁN</button>
          </div>
          {msg && <div style={{ marginTop: 10, fontSize: 13, color: isErr ? "#f85149" : "#3fb950" }}>{msgText}</div>}
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}>Order Book — Lệnh bán</div>
          {orderbook.length === 0 ? <div style={{ color: "#8b949e", fontSize: 14 }}>Chưa có lệnh bán</div> : (
            <table style={s.table}>
              <thead><tr><th style={s.th}>Giá (đ)</th><th style={{ ...s.th, textAlign: "right" }}>Số lượng</th></tr></thead>
              <tbody>{orderbook.map((o, i) => (
                <tr key={i}>
                  <td style={{ color: "#f85149", padding: "6px 0" }}>{Number(o.price).toLocaleString("vi-VN")}</td>
                  <td style={{ color: "#e6edf3", padding: "6px 0", textAlign: "right" }}>{o.total}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}>Lịch sử giao dịch</div>
          {trades.length === 0 ? <div style={{ color: "#8b949e", fontSize: 14 }}>Chưa có giao dịch</div> : (
            <table style={s.table}>
              <thead><tr><th style={s.th}>Giá</th><th style={s.th}>SL</th><th style={{ ...s.th, textAlign: "right" }}>Người mua</th></tr></thead>
              <tbody>{trades.slice(-10).reverse().map((t, i) => (
                <tr key={i}>
                  <td style={{ color: "#3fb950", padding: "6px 0" }}>{Number(t.price).toLocaleString("vi-VN")}</td>
                  <td style={{ color: "#e6edf3", padding: "6px 0" }}>{t.quantity}</td>
                  <td style={{ color: "#e6edf3", padding: "6px 0", textAlign: "right" }}>user{t.buyer_id}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem("session");
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (data) => {
    localStorage.setItem("session", JSON.stringify(data));
    setSession(data);
  };

  const handleLogout = () => {
    localStorage.removeItem("session");
    setSession(null);
  };

  return session ? <Exchange session={session} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />;
}