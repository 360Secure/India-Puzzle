import { useState, useEffect } from "react";
import IndiaMap from "./IndiaMap";
import indiaData from "./data/india.json";
import { CAPITALS } from "./constants";

function normalize(name) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/-/g, " ")
    .replace(/\./g, "")
    .replace(/\s+/g, " ")

    .replace("tamilnadu", "tamil nadu")
    .replace("andaman & nicobar", "andaman and nicobar islands")
    .replace("andaman and nicobar", "andaman and nicobar islands")

    .replace("daman and diu and dadra and nagar haveli", "dadra and nagar haveli and daman and diu")
    .replace("dadra and nagar haveli", "dadra and nagar haveli and daman and diu")

    .replace("chattisgarh", "chhattisgarh")
    .replace("telengana", "telangana")

    .trim();
}

export default function IndiaPuzzle() {
  const [placed, setPlaced] = useState({});
  const [score, setScore] = useState(0);
  const [states, setStates] = useState([]);

  useEffect(() => {
    const seen = new Set();

    const allStates = indiaData.features
      .map((s) => {
        const props = s.properties;

        const raw =
          props.ST_NM ||
          props.NAME ||
          props.NAME_1 ||
          Object.values(props)[0] ||
          "";

        const id = normalize(raw);

        return { raw, id };
      })
      .filter((s) => {
        if (seen.has(s.id)) return false;
        seen.add(s.id);
        return true;
      })
      .map((s, i) => ({
        id: s.id,
        label: `${s.raw} (${(CAPITALS[s.id] || (s.id.includes("chattisgarh") ? "Raipur" : CAPITALS[s.id])) || (s.id.includes("chhattis") || s.id.includes("chhatis") ? "Raipur" : (s.id.includes("daman") || s.id.includes("dadra")) ? "Daman" : "Unknown")})`,
        key: s.id + "-" + i
      }));

    setStates(allStates);
  }, []);

  const handleDrop = (e, stateId) => {
    const dragged = e.dataTransfer.getData("state");

    if (dragged === stateId && !placed[stateId]) {
      setPlaced((prev) => ({ ...prev, [stateId]: true }));
      setScore((prev) => prev + 1);
    }
  };

  const handleDragStart = (e, id) => {
    e.dataTransfer.setData("state", id);
  };

  return (
    <div style={{ display: "flex", gap: "20px", padding: "20px" }}>
      <div style={{ width: "70%" }}>
        <IndiaMap placed={placed} onDropState={handleDrop} />
      </div>

      <div style={{ width: "30%", maxHeight: "900px", overflow: "auto" }}>
        {states.map((s) =>
          !placed[s.id] ? (
            <div
              key={s.key}
              draggable
              onDragStart={(e) => handleDragStart(e, s.id)}
              style={{
                padding: "12px",
                margin: "8px",
                background: "#3b82f6",
                borderRadius: "8px",
                cursor: "grab",
                fontSize: "16px",
                fontWeight: "bold",
                color: "#fff",
                textAlign: "center"
              }}
            >
              {s.label}
            </div>
          ) : null
        )}
      </div>

      <div style={{ position: "absolute", top: 10, right: 20 }}>
        Score: {score}
      </div>
    </div>
  );
}
