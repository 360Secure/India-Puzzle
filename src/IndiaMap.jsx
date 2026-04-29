import { useEffect, useState } from "react";
import * as d3 from "d3";
import indiaData from "./data/india.json";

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

export default function IndiaMap({ placed, onDropState }) {
  const [geoData, setGeoData] = useState(null);

  useEffect(() => {
    setGeoData(indiaData);
  }, []);

  if (!geoData) return null;

  const width = 900;
  const height = 900;

  const projection = d3.geoMercator();
  projection.fitSize([width, height], geoData);

  const path = d3.geoPath().projection(projection);

  return (
    <svg width={width} height={height}>
      {geoData.features.map((state, i) => {
        const props = state.properties;

        const raw =
          props.ST_NM ||
          props.NAME ||
          props.NAME_1 ||
          Object.values(props)[0] ||
          "";

        const id = normalize(raw);

        return (
          <path
            key={i}
            d={path(state)}
            fill={placed[id] ? "#22c55e" : "#f3f4f6"}
            stroke="#000"
            strokeWidth="1.2"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDropState(e, id)}
          />
        );
      })}
    </svg>
  );
}
