
import React, { useEffect, useMemo, useState } from "react";
import mqtt from "mqtt";

const MQTT_BROKER_IP = "localhost";
const MQTT_BROKER_URL = "ws://localhost:9001";

const MQTT_OPTIONS = {
  
  reconnectPeriod: 3000,
  connectTimeout: 4000,
  clean: true,
  keepalive: 60,
};

const HEALTH_STATUS_STORAGE_KEY =
  "operatex_engine_health_status";


const STATUS = {
  HEALTHY: "Healthy",
  WARNING: "Warning",
  CRITICAL: "Critical",
  OFFLINE: "Offline",
};

const statusClass = {
  Healthy: "healthy",
  Warning: "warning",
  Critical: "critical",
  Offline: "offline",
};

const statusPriority = {
  Healthy: 1,
  Warning: 2,
  Critical: 3,
  Offline: 4,
};

const SHOW_PROCESS_DEVICES = false;

/*
  MQTT value mapping:
  1 = Healthy / Connected
  0 = Offline / Disconnected
*/
const MQTT_LIVE_NODES = {
  /*
    Paste the actual topics directly below when available.
    Leave an empty string ("") until the topic is confirmed.
  */
  itServer: {
    topic: "IT_SERVER",
  },

  otServer: {
    topic: "OT_SERVER",
  },

  dataLoggers: {
    "engine-data-logger": {
      topic: "Runtime/041/AppOpened",
    },
    "frame-data-logger": {
      topic: "Runtime/042/AppOpened",
    },
  },

  masterPanel: {
    topic: "ENGINE_MASTER_PLC",
  },

  dataConcentrators: {
    "dc-01": {
      topic: "ENGINE_PANEL1",
    },
    "dc-02": {
      topic: "ENGINE_PANEL2",
    },
    "dc-03": {
      topic: "ENGINE_PANEL3",
    },
    "dc-04": {
      topic: "ENGINE_PANEL4",
    },
    "dc-05": {
      topic: "ENGINE_PANEL5",
    },
    "dc-06": {
      topic: "ENGINE_PANEL6",
    },
  },


    processDevices: {
  "pd-01": { topic: "ST30_HealthStatus" },
  "pd-02": { topic: "ST41_HealthStatus" },
  "pd-03": { topic: "ST42_HealthStatus" },
  "pd-04": { topic: "ST43_HealthStatus" },
  "pd-05": { topic: "ST80_HealthStatus" },
  "pd-06": { topic: "ST91_HealthStatus" },
  "pd-07": { topic: "ST100_HealthStatus" },
  "pd-08": { topic: "ST120_HealthStatus" },
  "pd-09": { topic: "ST150_HealthStatus" },
  "pd-10": { topic: "ST170_HealthStatus" },
  "pd-11": { topic: "ST171_HealthStatus" },
},
  
};

const getMqttTopics = () => {
  const topics = [];

  if (MQTT_LIVE_NODES.itServer?.topic) {
    topics.push(MQTT_LIVE_NODES.itServer.topic);
  }

  if (MQTT_LIVE_NODES.otServer?.topic) {
    topics.push(MQTT_LIVE_NODES.otServer.topic);
  }

  Object.values(MQTT_LIVE_NODES.dataLoggers || {}).forEach((item) => {
    if (item?.topic) topics.push(item.topic);
  });

  if (MQTT_LIVE_NODES.masterPanel?.topic) {
    topics.push(MQTT_LIVE_NODES.masterPanel.topic);
  }

  Object.values(MQTT_LIVE_NODES.dataConcentrators || {}).forEach((item) => {
    if (item?.topic) topics.push(item.topic);
  });

  if (SHOW_PROCESS_DEVICES) {
    Object.values(MQTT_LIVE_NODES.processDevices || {}).forEach((item) => {
      if (item?.topic) topics.push(item.topic);
    });
  }

  return [...new Set(topics)];
};

const formatDateTime = (date) => {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const getStatusFromMqttValue = (value) => {
  const cleanValue = String(value ?? "").trim().toLowerCase();

  if (cleanValue === "1" || cleanValue === "true" || cleanValue === "connected") {
    return STATUS.HEALTHY;
  }

  if (
    cleanValue === "0" ||
    cleanValue === "false" ||
    cleanValue === "disconnected"
  ) {
    return STATUS.OFFLINE;
  }

  return STATUS.WARNING;
};

const createDefaultData = () => {
  const now = new Date().toISOString();

  return {
    itServer: {
      id: "it-server",
      name: "IT Server",
      ip: "localhost",
      status: STATUS.WARNING,
      lastUpdated: now,
      mqttTopic: MQTT_LIVE_NODES.itServer.topic,
      lastMqttValue: "Waiting",
    },
    otServer: {
      id: "ot-server",
      name: "OT Server",
      ip: "192.168.40.120",
      status: STATUS.WARNING,
      lastUpdated: now,
      mqttTopic: MQTT_LIVE_NODES.otServer.topic,
      lastMqttValue: "Waiting",
    },
    dataLoggers: [
      {
        id: "engine-data-logger",
        name: "Engine Data Logger",
        ip: "-",
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.dataLoggers["engine-data-logger"].topic,
        lastMqttValue: "Waiting",
      },
      
    ],
    masterPanel: {
      id: "master-panel",
      name: "ENGINE MASTER PLC",
      ip: '192.168.40.15',
      status: STATUS.WARNING,
      lastUpdated: now,
      mqttTopic: MQTT_LIVE_NODES.masterPanel.topic,
      lastMqttValue: "Waiting",
    },
    dataConcentrators: [
      {
        id: "dc-01",
        name: "ENGINE PANEL 1",
        ip: '192.168.40.21',
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.dataConcentrators["dc-01"].topic,
        lastMqttValue: "Waiting",
      },
      {
        id: "dc-02",
        name: "ENGINE PANEL 2",
        ip: '192.168.40.22',
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.dataConcentrators["dc-02"].topic,
        lastMqttValue: "Waiting",
      },
      {
        id: "dc-03",
        name: "ENGINE PANEL 3",
        ip: '192.168.40.23',
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.dataConcentrators["dc-03"].topic,
        lastMqttValue: "Waiting",
      },
      {
        id: "dc-04",
        name: "ENGINE PANEL 4",
        ip: '192.168.40.24',
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.dataConcentrators["dc-04"].topic,
        lastMqttValue: "Waiting",
      },
      {
        id: "dc-05",
        name: "ENGINE PANEL 5",
        ip: '192.168.40.25',
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.dataConcentrators["dc-05"].topic,
        lastMqttValue: "Waiting",
      },
      {
        id: "dc-06",
        name: "ENGINE PANEL 6",
        ip: '192.168.40.26',
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.dataConcentrators["dc-06"].topic,
        lastMqttValue: "Waiting",
      },
    ],
    processDevices: [
      {
        id: "pd-01",
        name: "GBD/GBDN Device",
        ip: "192.168.1.41",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-01"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-02",
        name: "Star Plate Tightening Device",
        ip: "192.168.1.42",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-02"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-03",
        name: "Oil Pump Fitment Device",
        ip: "192.168.1.43",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-03"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-04",
        name: "Clutch Nut Tightening Device",
        ip: "192.168.1.44",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-04"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-05",
        name: "Cam Chain Guide Fitment Device ",
        ip: "192.168.1.45",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-05"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-06",
        name: "Cylinder Head Fitment Device",
        ip: "192.168.1.46",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-06"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-07",
        name: "Cam Sprocket Fitment Device",
        ip: "192.168.1.47",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-07"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-08",
        name: "Flywheel Tightening Device",
        ip: "192.168.1.48",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-08"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-09",
        name: "Drive Sproket Fitment Device",
        ip: "192.168.1.49",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-09"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-10",
        name: "Leak Testing Device",
        ip: "192.168.1.50",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-10"].topic,
        lastMqttValue: "Static",
      },
      {
        id: "pd-11",
        name: "Oil Filling Device",
        ip: "192.168.1.51",
        status: STATUS.HEALTHY,
        lastUpdated: now,
        mqttTopic: MQTT_LIVE_NODES.processDevices["pd-11"].topic,
        lastMqttValue: "Static",
      },
    ],
  };
};

const createInitialData = () => {
  const defaultData = createDefaultData();

  try {
    const savedValue = localStorage.getItem(
      HEALTH_STATUS_STORAGE_KEY
    );

    if (!savedValue) return defaultData;

    const savedData = JSON.parse(savedValue);
    const savedLoggers = Array.isArray(savedData?.dataLoggers)
      ? savedData.dataLoggers
      : [];
    const savedConcentrators = Array.isArray(savedData?.dataConcentrators)
      ? savedData.dataConcentrators
      : [];
    const savedProcessDevices = Array.isArray(savedData?.processDevices)
      ? savedData.processDevices
      : [];

    return {
      ...defaultData,
      itServer: {
        ...defaultData.itServer,
        ...(savedData.itServer || {}),
      },
      otServer: {
        ...defaultData.otServer,
        ...(savedData.otServer || {}),
      },
      dataLoggers: defaultData.dataLoggers.map((item) => ({
        ...item,
        ...(savedLoggers.find((saved) => saved.id === item.id) || {}),
      })),
      masterPanel: {
        ...defaultData.masterPanel,
        ...(savedData.masterPanel || {}),
      },
      dataConcentrators: defaultData.dataConcentrators.map((item) => ({
        ...item,
        ...(savedConcentrators.find((saved) => saved.id === item.id) || {}),
      })),
      processDevices: defaultData.processDevices.map((item) => ({
        ...item,
        ...(savedProcessDevices.find((saved) => saved.id === item.id) || {}),
      })),
    };
  } catch (error) {
    console.error("[HEALTH STATUS RESTORE ERROR]", error);
    return defaultData;
  }
};


const getAllNodes = (data = {}) => {
  const dataLoggers = Array.isArray(data.dataLoggers)
    ? data.dataLoggers
    : [];

  const dataConcentrators = Array.isArray(data.dataConcentrators)
    ? data.dataConcentrators
    : [];

  const processDevices =
    SHOW_PROCESS_DEVICES && Array.isArray(data.processDevices)
      ? data.processDevices
      : [];

  return [
    data.itServer,
    data.otServer,
    ...dataLoggers,
    data.masterPanel,
    ...dataConcentrators,
    ...processDevices,
  ].filter(Boolean);
};

const getOverallStatus = (data) => {
  return getAllNodes(data).reduce((highest, node) => {
    return statusPriority[node.status] > statusPriority[highest]
      ? node.status
      : highest;
  }, STATUS.HEALTHY);
};

const getGroupStatus = (nodes) => {
  return nodes.reduce((highest, node) => {
    return statusPriority[node.status] > statusPriority[highest]
      ? node.status
      : highest;
  }, STATUS.HEALTHY);
};

const getSummary = (data) => {
  const nodes = getAllNodes(data);

  return {
    total: nodes.length,
    healthy: nodes.filter((x) => x.status === STATUS.HEALTHY).length,
    warning: nodes.filter((x) => x.status === STATUS.WARNING).length,
    critical: nodes.filter((x) => x.status === STATUS.CRITICAL).length,
    offline: nodes.filter((x) => x.status === STATUS.OFFLINE).length,
  };
};

const updateNodeByMqttTopic = (previous, topic, payloadValue) => {
  const now = new Date().toISOString();
  const nextStatus = getStatusFromMqttValue(payloadValue);
  const lastValue = String(payloadValue ?? "").trim();

  if (MQTT_LIVE_NODES.itServer.topic && MQTT_LIVE_NODES.itServer.topic === topic) {
    return {
      ...previous,
      itServer: {
        ...previous.itServer,
        status: nextStatus,
        lastUpdated: now,
        lastMqttValue: lastValue,
      },
    };
  }

  if (MQTT_LIVE_NODES.otServer.topic && MQTT_LIVE_NODES.otServer.topic === topic) {
    return {
      ...previous,
      otServer: {
        ...previous.otServer,
        status: nextStatus,
        lastUpdated: now,
        lastMqttValue: lastValue,
      },
    };
  }

  const loggerEntry = Object.entries(MQTT_LIVE_NODES.dataLoggers || {}).find(
    ([, config]) => config.topic && config.topic === topic
  );

  if (loggerEntry) {
    const [loggerId] = loggerEntry;

    return {
      ...previous,
      dataLoggers: previous.dataLoggers.map((node) =>
        node.id === loggerId
          ? {
              ...node,
              status: nextStatus,
              lastUpdated: now,
              lastMqttValue: lastValue,
            }
          : node
      ),
    };
  }

  if (MQTT_LIVE_NODES.masterPanel.topic === topic) {
    return {
      ...previous,
      masterPanel: {
        ...previous.masterPanel,
        status: nextStatus,
        lastUpdated: now,
        lastMqttValue: lastValue,
      },
    };
  }

  const dcEntry = Object.entries(MQTT_LIVE_NODES.dataConcentrators).find(
    ([, config]) => config.topic === topic
  );

  if (dcEntry) {
    const [dcId] = dcEntry;

    return {
      ...previous,
      dataConcentrators: previous.dataConcentrators.map((node) =>
        node.id === dcId
          ? {
              ...node,
              status: nextStatus,
              lastUpdated: now,
              lastMqttValue: lastValue,
            }
          : node
      ),
    };
  }

  const toolEntry = Object.entries(MQTT_LIVE_NODES.processDevices || {}).find(
    ([, config]) => config.topic === topic
  );

  if (toolEntry) {
    const [toolId] = toolEntry;

    return {
      ...previous,
      processDevices: previous.processDevices.map((node) =>
        node.id === toolId
          ? {
              ...node,
              status: nextStatus,
              lastUpdated: now,
              lastMqttValue: lastValue,
            }
          : node
      ),
    };
  }

  return previous;
};

const StatusDot = ({ status }) => {
  const cls = statusClass[status];

  return <span className={`status-dot ${cls}`} />;
};

const shouldBlinkNode = (status) => {
  return status === STATUS.OFFLINE || status === STATUS.CRITICAL;
};

const NodeCard = ({ node, compact = false }) => {
  const cls = statusClass[node.status];
  const blinkClass = shouldBlinkNode(node.status) ? "blink-disconnected" : "";

  return (
    <div className={`node-card ${compact ? "compact" : ""} ${cls} ${blinkClass}`}>
      <div className="node-card-glow" />
      <StatusDot status={node.status} />

      <div className="node-card-content">
        <div className="node-label">Name</div>
        <div className="node-name">{node.name}</div>

        <div className="node-info-grid">
          <div className="node-info-box">
            <span>IP Address</span>
            <strong>{node.ip}</strong>
          </div>

          <div className="node-info-box">
            <span>Last Updated</span>
            <strong>{formatDateTime(node.lastUpdated)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

const LinkEdge = ({ title, status = STATUS.HEALTHY }) => {
  const cls = statusClass[status] || "healthy";

  return (
    <div className={`link-edge ${cls}`}>
      <div className="link-label">{title}</div>
      <div className="link-line">
        <span className="link-packet" />
      </div>
      <div className="link-arrow">›</div>
    </div>
  );
};

const LayerPanel = ({ title, subtitle, nodes }) => {
  const groupStatus = getGroupStatus(nodes);
  const cls = statusClass[groupStatus];

  return (
    <div className={`layer-panel ${cls}`}>
      <div className="layer-header">
        <div>
          <div className="layer-title">{title}</div>
          <div className="layer-subtitle">{subtitle}</div>
        </div>

        <StatusDot status={groupStatus} />
      </div>

      <div className="layer-node-grid">
        {nodes.map((node) => (
          <NodeCard key={node.id} node={node} compact />
        ))}
      </div>
    </div>
  );
};

const HealthStatusTopologyPage = () => {
  const [healthData, setHealthData] = useState(createInitialData);

  const [mqttConnection, setMqttConnection] = useState({
    status: STATUS.WARNING,
    message: "Connecting to MQTT broker...",
    lastTopic: "-",
    lastValue: "-",
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        HEALTH_STATUS_STORAGE_KEY,
        JSON.stringify(healthData)
      );
    } catch (error) {
      console.error("[HEALTH STATUS SAVE ERROR]", error);
    }
  }, [healthData]);

  useEffect(() => {
    let isMounted = true;
    let client = null;

    const topics = getMqttTopics();

    const setMqttConnectionStatus = (status, message) => {
      if (!isMounted) return;

      setMqttConnection((prev) => ({
        ...prev,
        status,
        message,
      }));
    };

    try {
      client = mqtt.connect(MQTT_BROKER_URL, {
        ...MQTT_OPTIONS,
        clientId: `operatex_health_${Date.now()}_${Math.random()
          .toString(16)
          .slice(2)}`,
      });

      client.on("connect", () => {
        setMqttConnectionStatus(STATUS.HEALTHY, "MQTT Broker Connected");

        client.subscribe(topics, { qos: 0 }, (error) => {
          if (error) {
            setMqttConnectionStatus(
              STATUS.CRITICAL,
              `MQTT Subscribe Failed: ${error.message}`
            );
            return;
          }

          setMqttConnection((prev) => ({
            ...prev,
            message: `Subscribed to ${topics.length} live topics`,
          }));
        });
      });

      client.on("message", (topic, payload) => {
        if (!isMounted) return;

        const rawValue = payload?.toString()?.trim() ?? "";

        console.log("[MQTT RECEIVED]", {
          topic,
          rawValue,
        });

        setHealthData((previous) =>
          updateNodeByMqttTopic(previous, topic, rawValue)
        );

        setMqttConnection((prev) => ({
          ...prev,
          lastTopic: topic,
          lastValue: rawValue,
          message: `Last received: ${topic} = ${rawValue}`,
        }));
      });

      client.on("reconnect", () => {
        setMqttConnectionStatus(STATUS.WARNING, "Reconnecting MQTT Broker...");
      });

      client.on("offline", () => {
        setMqttConnectionStatus(STATUS.OFFLINE, "MQTT Broker Offline");
      });

      client.on("close", () => {
        if (!isMounted) return;
        setMqttConnectionStatus(STATUS.OFFLINE, "MQTT Connection Closed");
      });

      client.on("error", (error) => {
        setMqttConnectionStatus(STATUS.CRITICAL, `MQTT Error: ${error.message}`);
      });
    } catch (error) {
      setMqttConnectionStatus(STATUS.CRITICAL, `MQTT Init Failed: ${error.message}`);
    }

    return () => {
      isMounted = false;

      if (client) {
        client.end(true);
      }
    };
  }, []);

  const overallStatus = useMemo(() => getOverallStatus(healthData), [healthData]);
  const summary = useMemo(() => getSummary(healthData), [healthData]);

  const overallCls = statusClass[overallStatus];

  return (
    <div className="topology-page">
      <style>
        {`
          .topology-page {
            min-height: 100vh;
            padding: 24px;
            background:
              radial-gradient(circle at top left, rgba(219, 153, 65, 0.12), transparent 28%),
              linear-gradient(135deg, #eef2f7 0%, #f8fafc 100%);
            font-family: "Montserrat", Arial, sans-serif;
            color: #111827;
          }

          .topology-shell {
            min-height: calc(100vh - 48px);
            border-radius: 30px;
            padding: 24px;
            color: #ffffff;
            background:
              linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px),
              radial-gradient(circle at top left, rgba(219, 153, 65, 0.17), transparent 34%),
              linear-gradient(135deg, #07111d 0%, #101928 48%, #0b1220 100%);
            background-size: 28px 28px, 28px 28px, auto, auto;
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 18px 45px rgba(0, 0, 0, 0.22);
          }

          .topology-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 18px;
            margin-bottom: 18px;
          }

          .topology-eyebrow {
            color: #db9941;
            font-size: 12px;
            font-weight: 850;
            letter-spacing: 1px;
            text-transform: uppercase;
            margin-bottom: 6px;
            display: inline-block;
          }

          .topology-header h2 {
            margin: 0;
            font-size: clamp(21px, 2vw, 28px);
            font-weight: 900;
            letter-spacing: 0.2px;
          }

          .topology-header p {
            margin: 8px 0 0;
            max-width: 760px;
            color: #b9c4d0;
            font-size: 13px;
            line-height: 1.6;
          }

          .overall-pill {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 10px 15px;
            border-radius: 999px;
            font-size: 13px;
            font-weight: 800;
            white-space: nowrap;
            border: 1px solid transparent;
          }

          .overall-pill.healthy {
            color: #86efac;
            background: rgba(34, 197, 94, 0.14);
            border-color: rgba(34, 197, 94, 0.32);
          }

          .overall-pill.warning {
            color: #facc15;
            background: rgba(245, 158, 11, 0.14);
            border-color: rgba(245, 158, 11, 0.34);
          }

          .overall-pill.critical {
            color: #fca5a5;
            background: rgba(239, 68, 68, 0.14);
            border-color: rgba(239, 68, 68, 0.34);
          }

          .overall-pill.offline {
            color: #cbd5e1;
            background: rgba(148, 163, 184, 0.14);
            border-color: rgba(148, 163, 184, 0.34);
          }

          .summary-row {
            display: grid;
            grid-template-columns: repeat(5, minmax(120px, 1fr));
            gap: 12px;
            margin-bottom: 16px;
          }

          .summary-card {
            padding: 12px 14px;
            border-radius: 18px;
            background: rgba(255,255,255,0.055);
            border: 1px solid rgba(255,255,255,0.08);
          }

          .summary-card span {
            display: block;
            color: #9fb0c2;
            font-size: 11px;
            font-weight: 750;
            margin-bottom: 5px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .summary-card strong {
            display: block;
            font-size: 24px;
            font-weight: 900;
            color: #ffffff;
          }

          .summary-card.healthy {
            border-left: 4px solid #22c55e;
          }

          .summary-card.warning {
            border-left: 4px solid #f59e0b;
          }

          .summary-card.critical {
            border-left: 4px solid #ef4444;
          }

          .summary-card.offline {
            border-left: 4px solid #94a3b8;
          }

          .system-note {
            display: grid;
            grid-template-columns: repeat(4, minmax(150px, 1fr));
            gap: 12px;
            margin-bottom: 16px;
          }

          .system-note-card {
            padding: 12px 14px;
            border-radius: 18px;
            background: rgba(219,153,65,0.105);
            border: 1px solid rgba(219,153,65,0.22);
          }

          .system-note-card span {
            display: block;
            color: #ffcf8a;
            font-size: 11px;
            font-weight: 850;
            text-transform: uppercase;
            letter-spacing: 0.6px;
            margin-bottom: 5px;
          }

          .system-note-card strong {
            display: block;
            color: #ffffff;
            font-size: 20px;
            font-weight: 900;
          }

          .topology-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 14px;
            background: rgba(255, 255, 255, 0.045);
            border: 1px solid rgba(255, 255, 255, 0.075);
            border-radius: 16px;
            padding: 12px 14px;
            margin-bottom: 22px;
            color: #c8d3df;
            font-size: 13px;
          }

          .topology-toolbar strong {
            color: #ffffff;
          }

          .toolbar-btn {
            border: 0;
            padding: 8px 14px;
            border-radius: 999px;
            background: rgba(148, 163, 184, 0.18);
            color: #dbe4ef;
            font-size: 12px;
            font-weight: 850;
          }

          .toolbar-btn.active {
            background: rgba(34, 197, 94, 0.16);
            color: #86efac;
            box-shadow: 0 0 0 1px rgba(34, 197, 94, 0.22) inset;
          }

          .hierarchy-strip {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
            margin-bottom: 24px;
            color: #dbe4ef;
            font-size: 12px;
            font-weight: 800;
          }

          .hierarchy-chip {
            padding: 8px 11px;
            border-radius: 999px;
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.08);
          }

          .hierarchy-arrow {
            color: #db9941;
            font-size: 18px;
            font-weight: 900;
          }

          .topology-flow {
            width: 100%;
            display: grid;
            grid-template-columns:
              minmax(210px, 1fr)
              minmax(46px, 72px)
              minmax(210px, 1fr)
              minmax(46px, 72px)
              minmax(280px, 1.2fr)
              minmax(46px, 72px)
              minmax(210px, 1fr)
              minmax(46px, 72px)
              minmax(320px, 1.55fr);
            align-items: center;
            gap: 0;
          }

          .node-card {
            position: relative;
            min-height: 138px;
            padding: 18px;
            border-radius: 24px;
            overflow: hidden;
            background:
              linear-gradient(135deg, rgba(255,255,255,0.11), rgba(255,255,255,0.045)),
              radial-gradient(circle at top right, rgba(255,255,255,0.13), transparent 38%);
            border: 1px solid rgba(255,255,255,0.12);
            box-shadow:
              0 18px 38px rgba(0,0,0,0.24),
              inset 0 1px 0 rgba(255,255,255,0.12);
            transition: 0.25s ease;
          }

          .node-card:hover {
            transform: translateY(-4px);
            background:
              linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.06)),
              radial-gradient(circle at top right, rgba(255,255,255,0.17), transparent 38%);
          }

          .node-card::before {
            content: "";
            position: absolute;
            inset: 0;
            background-image:
              linear-gradient(rgba(255,255,255,0.032) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.032) 1px, transparent 1px);
            background-size: 18px 18px;
            opacity: 0.5;
            pointer-events: none;
          }

          .node-card::after {
            content: "";
            position: absolute;
            left: 0;
            top: 18px;
            bottom: 18px;
            width: 5px;
            border-radius: 0 999px 999px 0;
          }

          .node-card.healthy::after {
            background: #22c55e;
            box-shadow: 0 0 24px rgba(34, 197, 94, 0.9);
          }

          .node-card.warning::after {
            background: #f59e0b;
            box-shadow: 0 0 24px rgba(245, 158, 11, 0.9);
          }

          .node-card.critical::after {
            background: #ef4444;
            box-shadow: 0 0 24px rgba(239, 68, 68, 0.9);
          }

          .node-card.offline::after {
            background: #94a3b8;
            box-shadow: 0 0 24px rgba(148, 163, 184, 0.9);
          }

          .node-card.blink-disconnected {
  animation: disconnectedBlink 1s ease-in-out infinite;
}

.node-card.blink-disconnected .status-dot {
  animation: disconnectedDotBlink 0.75s ease-in-out infinite;
}

.node-card.blink-disconnected::after {
  animation: disconnectedSideBlink 0.75s ease-in-out infinite;
}

@keyframes disconnectedBlink {
  0% {
    box-shadow:
      0 18px 38px rgba(0,0,0,0.24),
      inset 0 1px 0 rgba(255,255,255,0.12),
      0 0 0 rgba(239, 68, 68, 0);
  }

  50% {
    box-shadow:
      0 18px 38px rgba(0,0,0,0.24),
      inset 0 1px 0 rgba(255,255,255,0.12),
      0 0 28px rgba(239, 68, 68, 0.72);
    border-color: rgba(239, 68, 68, 0.72);
    transform: translateY(-2px);
  }

  100% {
    box-shadow:
      0 18px 38px rgba(0,0,0,0.24),
      inset 0 1px 0 rgba(255,255,255,0.12),
      0 0 0 rgba(239, 68, 68, 0);
  }
}

@keyframes disconnectedDotBlink {
  0% {
    opacity: 0.35;
    transform: scale(0.85);
  }

  50% {
    opacity: 1;
    transform: scale(1.25);
  }

  100% {
    opacity: 0.35;
    transform: scale(0.85);
  }
}

@keyframes disconnectedSideBlink {
  0% {
    opacity: 0.35;
  }

  50% {
    opacity: 1;
    box-shadow: 0 0 32px rgba(239, 68, 68, 1);
  }

  100% {
    opacity: 0.35;
  }
}

          .node-card.compact {
            min-height: 106px;
            padding: 13px;
            border-radius: 18px;
          }

          .node-card-content {
            position: relative;
            z-index: 2;
            padding-right: 18px;
          }

          .node-label {
            color: #8fa1b6;
            font-size: 10px;
            font-weight: 850;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 5px;
          }

          .node-name {
            color: #ffffff;
            font-size: 18px;
            font-weight: 900;
            line-height: 1.22;
            margin-bottom: 14px;
          }

          .node-card.compact .node-name {
            font-size: 14px;
            margin-bottom: 10px;
          }

          .node-info-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 8px;
          }

          .node-info-box {
            padding: 8px 9px;
            border-radius: 12px;
            background: rgba(0,0,0,0.18);
            border: 1px solid rgba(255,255,255,0.075);
          }

          .node-info-box span {
            display: block;
            color: #8fa1b6;
            font-size: 9px;
            font-weight: 850;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            margin-bottom: 4px;
          }

          .node-info-box strong {
            display: block;
            color: #dbe4ef;
            font-size: 11px;
            font-weight: 850;
            line-height: 1.35;
            font-family: "Consolas", "Courier New", monospace;
            word-break: break-word;
          }

          .node-card.compact .node-info-box strong {
            font-size: 10px;
          }

          .status-dot {
            width: 11px;
            height: 11px;
            border-radius: 50%;
            display: inline-block;
            animation: pulseDot 1.4s infinite;
          }

          .node-card .status-dot {
            position: absolute;
            right: 16px;
            top: 16px;
            z-index: 3;
          }

          .status-dot.healthy {
            background: #22c55e;
            box-shadow: 0 0 0 6px rgba(34,197,94,0.13), 0 0 22px rgba(34,197,94,0.8);
          }

          .status-dot.warning {
            background: #f59e0b;
            box-shadow: 0 0 0 6px rgba(245,158,11,0.14), 0 0 22px rgba(245,158,11,0.8);
          }

          .status-dot.critical {
            background: #ef4444;
            box-shadow: 0 0 0 6px rgba(239,68,68,0.14), 0 0 22px rgba(239,68,68,0.8);
          }

          .status-dot.offline {
            background: #94a3b8;
            box-shadow: 0 0 0 6px rgba(148,163,184,0.14), 0 0 22px rgba(148,163,184,0.8);
          }

          .link-edge {
            position: relative;
            height: 80px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .link-label {
            position: absolute;
            top: 0;
            left: 50%;
            transform: translateX(-50%);
            white-space: nowrap;
            color: #ffcf8a;
            background: rgba(219,153,65,0.12);
            border: 1px solid rgba(219,153,65,0.28);
            border-radius: 999px;
            padding: 5px 9px;
            font-size: 10px;
            font-weight: 850;
            letter-spacing: 0.3px;
          }

          .link-line {
            width: 100%;
            max-width: 70px;
            height: 2px;
            position: relative;
            border-radius: 999px;
            background: linear-gradient(
              to right,
              rgba(219,153,65,0.1),
              rgba(219,153,65,0.9),
              rgba(219,153,65,0.1)
            );
          }

          .link-packet {
            position: absolute;
            top: 50%;
            left: 0;
            width: 8px;
            height: 8px;
            transform: translateY(-50%);
            border-radius: 50%;
            background: #db9941;
            box-shadow: 0 0 18px rgba(219,153,65,0.95);
            animation: packetMove 1.8s linear infinite;
          }

          .link-arrow {
            color: #db9941;
            font-size: 34px;
            font-weight: 300;
            margin-left: -3px;
            transform: translateY(1px);
          }

          .layer-panel {
            min-height: 380px;
            border-radius: 26px;
            padding: 16px;
            background:
              linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.04)),
              radial-gradient(circle at top right, rgba(255,255,255,0.12), transparent 38%);
            border: 1px solid rgba(255,255,255,0.1);
            box-shadow: 0 18px 38px rgba(0,0,0,0.22);
            position: relative;
            overflow: hidden;
          }

          .layer-panel::before {
            content: "";
            position: absolute;
            inset: 0;
            background-image:
              linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
            background-size: 18px 18px;
            pointer-events: none;
          }

          .layer-panel::after {
            content: "";
            position: absolute;
            left: 0;
            right: 0;
            top: 0;
            height: 4px;
          }

          .layer-panel.healthy::after {
            background: #22c55e;
            box-shadow: 0 0 24px rgba(34,197,94,0.75);
          }

          .layer-panel.warning::after {
            background: #f59e0b;
            box-shadow: 0 0 24px rgba(245,158,11,0.75);
          }

          .layer-panel.critical::after {
            background: #ef4444;
            box-shadow: 0 0 24px rgba(239,68,68,0.75);
          }

          .layer-panel.offline::after {
            background: #94a3b8;
            box-shadow: 0 0 24px rgba(148,163,184,0.75);
          }

          .layer-header {
            position: relative;
            z-index: 2;
            display: flex;
            justify-content: space-between;
            gap: 12px;
            align-items: flex-start;
            margin-bottom: 14px;
            padding-bottom: 12px;
            border-bottom: 1px solid rgba(255,255,255,0.08);
          }

          .layer-title {
            font-size: 16px;
            font-weight: 900;
            color: #ffffff;
            line-height: 1.25;
          }

          .layer-subtitle {
            margin-top: 4px;
            color: #9fb0c2;
            font-size: 11px;
            font-weight: 700;
          }

          .layer-node-grid {
            position: relative;
            z-index: 2;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
            gap: 12px;
          }

          .node-card-glow {
            position: absolute;
            inset: auto -30% -45% -30%;
            height: 70%;
            background: radial-gradient(circle, rgba(255,255,255,0.12), transparent 70%);
            pointer-events: none;
          }

          @keyframes pulseDot {
            0% {
              opacity: 0.45;
              transform: scale(0.86);
            }
            50% {
              opacity: 1;
              transform: scale(1);
            }
            100% {
              opacity: 0.45;
              transform: scale(0.86);
            }
          }

          @keyframes packetMove {
            0% {
              left: 0;
              opacity: 0;
            }
            15% {
              opacity: 1;
            }
            85% {
              opacity: 1;
            }
            100% {
              left: calc(100% - 8px);
              opacity: 0;
            }
          }

          @media (max-width: 1400px) {
            .topology-flow {
              grid-template-columns:
                minmax(210px, 1fr)
                minmax(44px, 64px)
                minmax(210px, 1fr)
                minmax(44px, 64px)
                minmax(210px, 1fr);
              row-gap: 22px;
            }

            .topology-flow .layer-panel:nth-of-type(1) {
              grid-column: 1 / span 3;
            }
          }

          @media (max-width: 1200px) {
            .summary-row {
              grid-template-columns: repeat(2, minmax(130px, 1fr));
            }

            .system-note {
              grid-template-columns: repeat(2, minmax(150px, 1fr));
            }

            .topology-flow {
              display: flex;
              flex-direction: column;
              align-items: stretch;
              gap: 14px;
            }

            .link-edge {
              height: 56px;
              flex-direction: column;
              gap: 6px;
            }

            .link-label {
              position: static;
              transform: none;
            }

            .link-line {
              width: 2px;
              height: 28px;
              max-width: none;
              background: linear-gradient(
                to bottom,
                rgba(219,153,65,0.1),
                rgba(219,153,65,0.9),
                rgba(219,153,65,0.1)
              );
            }

            .link-packet {
              left: 50%;
              top: 0;
              transform: translateX(-50%);
              animation: packetMoveVertical 1.8s linear infinite;
            }

            .link-arrow {
              transform: rotate(90deg);
              margin-left: 0;
              font-size: 28px;
            }

            .node-card {
              width: 100%;
              min-height: 128px;
            }

            .layer-panel {
              min-height: auto;
            }
          }

          @keyframes packetMoveVertical {
            0% {
              top: 0;
              opacity: 0;
            }
            15% {
              opacity: 1;
            }
            85% {
              opacity: 1;
            }
            100% {
              top: calc(100% - 8px);
              opacity: 0;
            }
          }

          @media (max-width: 768px) {
            .topology-page {
              padding: 12px;
            }

            .topology-shell {
              min-height: calc(100vh - 24px);
              padding: 16px;
              border-radius: 22px;
            }

            .topology-header,
            .topology-toolbar {
              flex-direction: column;
              align-items: flex-start;
            }

            .summary-row,
            .system-note {
              grid-template-columns: 1fr;
            }

            .overall-pill {
              white-space: normal;
            }

            .node-card {
              min-height: 120px;
              padding: 15px;
              border-radius: 20px;
            }

            .node-name {
              font-size: 16px;
            }

            .layer-node-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div className="topology-shell">
        <div className="topology-header">
          <div>
            <span className="topology-eyebrow">Live System Monitoring</span>
            <h2>Engine Line (041) System Communication Health Topology</h2>
          </div>
        </div>

        <div className="hierarchy-strip">
  <span className="hierarchy-chip">
    IT Server
  </span>

  <span className="hierarchy-arrow">→</span>

  <span className="hierarchy-chip">
    OT Server
  </span>

  <span className="hierarchy-arrow">→</span>

  <span className="hierarchy-chip">
    Master Panel
  </span>

  <span className="hierarchy-arrow">→</span>

  <span className="hierarchy-chip">
    Data Concentrators
  </span>

  {SHOW_PROCESS_DEVICES && (
    <>
      <span className="hierarchy-arrow">→</span>

      <span className="hierarchy-chip">
        Process Devices
      </span>
    </>
  )}

  <span className="hierarchy-arrow">→</span>

  <span className="hierarchy-chip">
    Data Logger
  </span>
</div>

        <div className="topology-flow">
  <NodeCard node={healthData.itServer} />

  <LinkEdge title="connected to" />

  <NodeCard node={healthData.otServer} />

  <LinkEdge title="connected to" />

  <NodeCard node={healthData.masterPanel} />

  <LinkEdge title="connected to" />

  <LayerPanel
    title="Data Concentrators"
    subtitle="6 concentrators connected with Master Panel"
    nodes={healthData.dataConcentrators}
  />

  {SHOW_PROCESS_DEVICES && (
    <>
      <LinkEdge title="connected to" />

      <LayerPanel
        title="Process Devices"
        subtitle="11 process devices connected through concentrators"
        nodes={healthData.processDevices}
      />
    </>
  )}

  <LinkEdge title="connected to" />

  <LayerPanel
    title="Data Logger"
    subtitle="Data logger connected with the 6 Data Concentrators"
    nodes={healthData.dataLoggers}
  />
</div>
      </div>
    </div>
  );
};

export default HealthStatusTopologyPage;