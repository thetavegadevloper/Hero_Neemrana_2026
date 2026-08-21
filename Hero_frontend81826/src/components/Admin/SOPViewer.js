import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import mqtt from "mqtt";
import { useParams } from "react-router-dom";
import API_BASE_URL from "../../config";
import { MQTT_BROKER_URL } from "../../config";

const FILE_BASE = API_BASE_URL;

const SOPViewer = () => {

  const { stageNo } = useParams();

  const [vin, setVin] = useState("");
  const [sku, setSku] = useState("");
  const [modelName, setModelName] = useState("");

  const [documents, setDocuments] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
 const [loading, setLoading] = useState(false);

  const mqttClientRef = useRef(null);

  const VIN_TOPIC = `ST${stageNo}_EngineNumber`;

  /* ================= MQTT ================= */

  useEffect(() => {

    const client = mqtt.connect(MQTT_BROKER_URL, {
      username: "mqttuser",
      password: "Theta@123",
      reconnectPeriod: 3000
    });

    mqttClientRef.current = client;

    client.on("connect", () => {
      console.log("MQTT Connected");
      client.subscribe(VIN_TOPIC);
    });

    client.on("message", (topic, message) => {

      if (topic === VIN_TOPIC) {

        const newVin = message.toString().trim();

        if (!newVin || newVin === vin) return;

        console.log("VIN RECEIVED:", newVin);

        setVin(newVin);
        fetchSkuFromVin(newVin);
      }

    });

    return () => client.end(true);

  }, [stageNo]);

  /* ================= GET SKU FROM VIN ================= */

  const fetchSkuFromVin = async (vinNo) => {

    try {

      const res = await fetch(`${API_BASE_URL}/api/vin/get-model-by-vin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vin_no: vinNo,
          stage_no: stageNo
        })
      });

      const json = await res.json();

      if (!json?.model) return;

      const modelCode = json.model.model_code;
      const model = json.model.model_name;

      setSku(modelCode);
      setModelName(model);

      fetchSOP(modelCode);

    } catch (err) {
      console.error("VIN API ERROR", err);
    }

  };

  /* ================= LOAD SOP ================= */

  const fetchSOP = async (modelCode) => {

    try {

      setLoading(true);

      const res = await axios.get(
        `${API_BASE_URL}/api/stage-documents/by-model-stage/${modelCode}/${stageNo}`
      );

      const data = res.data?.data || [];
      const docs = data.flatMap((d) => d.documents || []);

      setDocuments(docs);
      setCurrentIndex(0);

    } catch (err) {
      console.error("SOP Load Error", err);
    }
    finally {
      setLoading(false);
    }

  };

  /* ================= AUTO SLIDESHOW ================= */

  useEffect(() => {

    if (!documents.length) return;

    const doc = documents[currentIndex];

    if (doc.mime_type?.startsWith("image")) {

      const timer = setTimeout(() => {
        setCurrentIndex((p) => (p + 1) % documents.length);
      }, 10000);

      return () => clearTimeout(timer);
    }

  }, [currentIndex, documents]);

  const buildUrl = (path) => {
    if (!path) return "";
    return `${FILE_BASE}/${path.replace(/\\/g, "/")}`;
  };

if (!vin) {
  return <div style={styles.center}>WAITING FOR VIN...</div>;
}

if (loading) {
  return <div style={styles.center}>LOADING SOP...</div>;
}

if (!documents.length) {
  return <div style={styles.center}>NO SOP AVAILABLE</div>;
}

  const doc = documents[currentIndex];
  const url = buildUrl(doc.path);

  console.log("DOCUMENT:", doc);
console.log("MEDIA URL:", url);

  return (
    <div style={styles.root}>

      {/* TOP BAR */}

      <div style={styles.topBar}>

        <div>
          <span style={styles.label}>STAGE :</span>
          <span style={styles.value}>{stageNo}</span>
        </div>

        <div>
          <span style={styles.label}>VIN :</span>
          <span style={styles.vin}>{vin || "-"}</span>
        </div>

        <div>
          <span style={styles.label}>SKU :</span>
          <span style={styles.value}>{sku || "-"}</span>
        </div>

        <div>
          <span style={styles.label}>MODEL :</span>
          <span style={styles.value}>{modelName || "-"}</span>
        </div>

      </div>

      {/* MEDIA */}

      <div style={styles.media}>

        {doc.mime_type?.startsWith("image") && (
          <img src={url} alt="" style={styles.mediaContent} />
        )}

        {doc.mime_type?.startsWith("video") && (
          <video
            autoPlay
            muted
            playsInline
            onEnded={() =>
              setCurrentIndex((p) => (p + 1) % documents.length)
            }
            style={styles.mediaContent}
          >
            <source src={url} type={doc.mime_type} />
          </video>
        )}

      </div>

      {/* FOOTER */}

      <div style={styles.footer}>
        Powered by Opertex Thetavega
      </div>

    </div>
  );

};

export default SOPViewer;


/* ================= STYLES ================= */

const styles = {

  root: {
    height: "100vh",
    width: "100%",
    background: "#000",
    display: "flex",
    flexDirection: "column",
    color: "#fff",
    fontFamily: "Segoe UI, sans-serif"
  },

  topBar: {
    height: "8%",
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    borderBottom: "3px solid #ffd900",
    fontSize: "34px",
    fontWeight: "bold"
  },

  label: {
    color: "#ffd900",
    marginRight: 10
  },

  value: {
    color: "#ffffff"
  },

  vin: {
    color: "#00eaff",
    fontWeight: "bold"
  },

  media: {
    height: "88%",
    width: "100%",
    overflow: "hidden"
  },

  mediaContent: {
    width: "100%",
    height: "100%",
    objectFit: "contain"
  },

  footer: {
    height: "4%",
    background: "#ff7a00",
    color: "#000",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: 20,
    fontWeight: "bold"
  },

  center: {
    height: "100vh",
    background: "#000",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 40,
    fontWeight: "bold"
  }

};