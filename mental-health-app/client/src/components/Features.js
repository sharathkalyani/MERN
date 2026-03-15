import React, { useEffect, useState } from "react";
import axios from "axios";

function Features() {
  const [apiMessage, setApiMessage] = useState("");

  useEffect(() => {
    axios.get("http://localhost:5000/api/health")
      .then(res => setApiMessage(res.data.message))
      .catch(err => console.error(err));
  }, []);

  return (
    <section style={{ padding: "20px", textAlign: "center" }}>
      <h2>Features</h2>
      <p>• Mood tracking</p>
      <p>• Guided meditations</p>
      <p>• Professional therapist connect</p>
      <p style={{ color: "green" }}>{apiMessage}</p>
    </section>
  );
}

export default Features;
