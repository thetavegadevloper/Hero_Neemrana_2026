
import React, { useEffect, useMemo, useState } from "react";
import mqtt from "mqtt";
// Import the MQTT broker URL from the config file
/*
 Browser-based React applications require MQTT over WebSocket.
*/

const MQTT_BROKER_IP = "localhost";
const MQTT_BROKER_URL = "ws://localhost:9001";


const MQTT_OPTIONS = {
    reconnectPeriod: 3000,
    connectTimeout: 4000,
    clean: true,
    keepalive: 60,
};

const HEALTH_STATUS_STORAGE_KEY =
    "operatex_frame_health_status";

const STATUS = {
    HEALTHY: "Healthy",
    WARNING: "Warning",
    CRITICAL: "Critical",
    OFFLINE: "Offline",
};

const statusClass = {
    [STATUS.HEALTHY]: "healthy",
    [STATUS.WARNING]: "warning",
    [STATUS.CRITICAL]: "critical",
    [STATUS.OFFLINE]: "offline",
};

const statusPriority = {
    [STATUS.HEALTHY]: 1,
    [STATUS.WARNING]: 2,
    [STATUS.CRITICAL]: 3,
    [STATUS.OFFLINE]: 4,
};

const MQTT_LIVE_NODES = {
    itServer: {
        topic: "IT_SERVER",
    },

    otServer: {
        topic: "OT_SERVER",
    },

    dataLoggers: {
        "frame-data-logger": {
            topic: "Runtime/042/AppOpened",
        },
    },

    frameMasterPanel: {
        topic: "FRAME_MASTER_PLC",
    },

    framePanels: {
        "panel-01": {
            topic: "FRAME_PANEL1",
        },
        "panel-02": {
            topic: "FRAME_PANEL2",
        },
        "panel-03": {
            topic: "FRAME_PANEL3",
        },
        "panel-04": {
            topic: "FRAME_PANEL4",
        },
        "panel-05": {
            topic: "FRAME_PANEL5",
        },
        "panel-06": {
            topic: "FRAME_PANEL6",
        },
    },

    stiffnessMachine: {
        topic: "STIFFNESS_PLC",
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

    Object.values(
        MQTT_LIVE_NODES.dataLoggers || {}
    ).forEach((node) => {
        if (node?.topic) {
            topics.push(node.topic);
        }
    });

    if (MQTT_LIVE_NODES.frameMasterPanel?.topic) {
        topics.push(
            MQTT_LIVE_NODES.frameMasterPanel.topic
        );
    }

    Object.values(
        MQTT_LIVE_NODES.framePanels || {}
    ).forEach((node) => {
        if (node?.topic) {
            topics.push(node.topic);
        }
    });

    if (MQTT_LIVE_NODES.stiffnessMachine?.topic) {
        topics.push(
            MQTT_LIVE_NODES.stiffnessMachine.topic
        );
    }

    return [...new Set(topics)];
};

const formatDateTime = (value) => {
    if (!value) {
        return "-";
    }

    return new Date(value).toLocaleString("en-IN", {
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
    const cleanValue = String(value ?? "")
        .trim()
        .toLowerCase();

    if (
        cleanValue === "1" ||
        cleanValue === "true" ||
        cleanValue === "connected" ||
        cleanValue === "online" ||
        cleanValue === "healthy"
    ) {
        return STATUS.HEALTHY;
    }

    if (
        cleanValue === "0" ||
        cleanValue === "false" ||
        cleanValue === "disconnected" ||
        cleanValue === "offline"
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
        id: "frame-data-logger",
        name: "Frame Data Logger",
        ip: "-",
        status: STATUS.WARNING,
        lastUpdated: now,
        mqttTopic:
            MQTT_LIVE_NODES.dataLoggers[
                "frame-data-logger"
            ].topic,
        lastMqttValue: "Waiting",
    },
],

        frameMasterPanel: {
            id: "frame-master-panel",
            name: "Frame Master PLC",
            ip: "192.168.40.61",
            status: STATUS.WARNING,
            lastUpdated: now,
            mqttTopic: MQTT_LIVE_NODES.frameMasterPanel.topic,
            lastMqttValue: "Waiting",
        },

        framePanels: [
            {
                id: "panel-01",
                name: "Frame Panel 1",
                ip: "192.168.40.67",
                status: STATUS.WARNING,
                lastUpdated: now,
                mqttTopic:
                    MQTT_LIVE_NODES.framePanels["panel-01"].topic,
                lastMqttValue: "Waiting",
            },
            {
                id: "panel-02",
                name: "Frame Panel 2",
                ip: "192.168.40.68",
                status: STATUS.WARNING,
                lastUpdated: now,
                mqttTopic:
                    MQTT_LIVE_NODES.framePanels["panel-02"].topic,
                lastMqttValue: "Waiting",
            },
            {
                id: "panel-03",
                name: "Frame Panel 3",
                ip: "192.168.40.69",
                status: STATUS.WARNING,
                lastUpdated: now,
                mqttTopic:
                    MQTT_LIVE_NODES.framePanels["panel-03"].topic,
                lastMqttValue: "Waiting",
            },
            {
                id: "panel-04",
                name: "Frame Panel 4",
                ip: "192.168.40.70",
                status: STATUS.WARNING,
                lastUpdated: now,
                mqttTopic:
                    MQTT_LIVE_NODES.framePanels["panel-04"].topic,
                lastMqttValue: "Waiting",
            },
            {
                id: "panel-05",
                name: "Frame Panel 5",
                ip: "192.168.40.71",
                status: STATUS.WARNING,
                lastUpdated: now,
                mqttTopic:
                    MQTT_LIVE_NODES.framePanels["panel-05"].topic,
                lastMqttValue: "Waiting",
            },
            {
                id: "panel-06",
                name: "Frame Panel 6",
                ip: "192.168.40.72",
                status: STATUS.WARNING,
                lastUpdated: now,
                mqttTopic:
                    MQTT_LIVE_NODES.framePanels["panel-06"].topic,
                lastMqttValue: "Waiting",
            },
        ],

        stiffnessMachine: {
            id: "stiffness-machine",
            name: "Stiffness Machine",
            ip: "192.168.40.73",
            status: STATUS.WARNING,
            lastUpdated: now,
            mqttTopic: MQTT_LIVE_NODES.stiffnessMachine.topic,
            lastMqttValue: "Waiting",
        },
    };
};

const createInitialData = () => {
    const defaultData = createDefaultData();

    try {
        const savedValue = localStorage.getItem(
            HEALTH_STATUS_STORAGE_KEY
        );

        if (!savedValue) {
            return defaultData;
        }

        const savedData = JSON.parse(savedValue);

        const savedPanels = Array.isArray(
            savedData?.framePanels
        )
            ? savedData.framePanels
            : [];

            const savedDataLoggers = Array.isArray(
    savedData?.dataLoggers
)
    ? savedData.dataLoggers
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

            dataLoggers: defaultData.dataLoggers.map(
                (defaultLogger) => {
                    const savedLogger =
                        savedDataLoggers.find(
                            (logger) =>
                                logger.id ===
                                defaultLogger.id
                        );

                    return {
                        ...defaultLogger,
                        ...(savedLogger || {}),
                    };
                }
            ),

            frameMasterPanel: {
                ...defaultData.frameMasterPanel,
                ...(savedData.frameMasterPanel || {}),
            },

            framePanels: defaultData.framePanels.map(
                (defaultPanel) => {
                    const savedPanel = savedPanels.find(
                        (panel) =>
                            panel.id === defaultPanel.id
                    );

                    return {
                        ...defaultPanel,
                        ...(savedPanel || {}),
                    };
                }
            ),

            stiffnessMachine: {
                ...defaultData.stiffnessMachine,
                ...(savedData.stiffnessMachine || {}),
            },
        };
    } catch (error) {
        console.error(
            "[HEALTH STATUS RESTORE ERROR]",
            error
        );

        return defaultData;
    }
};

const getAllNodes = (data = {}) => {
    const dataLoggers = Array.isArray(
        data.dataLoggers
    )
        ? data.dataLoggers
        : [];

    const framePanels = Array.isArray(
        data.framePanels
    )
        ? data.framePanels
        : [];

    return [
        data.itServer,
        data.otServer,
        ...dataLoggers,
        data.frameMasterPanel,
        ...framePanels,
        data.stiffnessMachine,
    ].filter(Boolean);
};

const getOverallStatus = (data) => {
    return getAllNodes(data).reduce((highestStatus, node) => {
        const nodePriority = statusPriority[node.status] || 0;
        const highestPriority =
            statusPriority[highestStatus] || 0;

        return nodePriority > highestPriority
            ? node.status
            : highestStatus;
    }, STATUS.HEALTHY);
};

const getGroupStatus = (nodes = []) => {
    return nodes.reduce((highestStatus, node) => {
        const nodePriority = statusPriority[node.status] || 0;
        const highestPriority =
            statusPriority[highestStatus] || 0;

        return nodePriority > highestPriority
            ? node.status
            : highestStatus;
    }, STATUS.HEALTHY);
};

const getSummary = (data) => {
    const nodes = getAllNodes(data);

    return {
        total: nodes.length,
        healthy: nodes.filter(
            (node) => node.status === STATUS.HEALTHY
        ).length,
        warning: nodes.filter(
            (node) => node.status === STATUS.WARNING
        ).length,
        critical: nodes.filter(
            (node) => node.status === STATUS.CRITICAL
        ).length,
        offline: nodes.filter(
            (node) => node.status === STATUS.OFFLINE
        ).length,
    };
};

const updateNodeByMqttTopic = (
    previous,
    topic,
    payloadValue
) => {
    const now = new Date().toISOString();

    const nextStatus =
        getStatusFromMqttValue(payloadValue);

    const lastValue = String(
        payloadValue ?? ""
    ).trim();

    if (MQTT_LIVE_NODES.itServer.topic === topic) {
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

    if (MQTT_LIVE_NODES.otServer.topic === topic) {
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

    const dataLoggerEntry = Object.entries(
        MQTT_LIVE_NODES.dataLoggers
    ).find(
        ([, config]) =>
            config.topic === topic
    );

    if (dataLoggerEntry) {
        const [dataLoggerId] =
            dataLoggerEntry;

        return {
            ...previous,
            dataLoggers:
                previous.dataLoggers.map(
                    (node) =>
                        node.id ===
                        dataLoggerId
                            ? {
                                  ...node,
                                  status:
                                      nextStatus,
                                  lastUpdated:
                                      now,
                                  lastMqttValue:
                                      lastValue,
                              }
                            : node
                ),
        };
    }

    if (
        MQTT_LIVE_NODES.frameMasterPanel
            .topic === topic
    ) {
        return {
            ...previous,
            frameMasterPanel: {
                ...previous.frameMasterPanel,
                status: nextStatus,
                lastUpdated: now,
                lastMqttValue: lastValue,
            },
        };
    }

    if (
        MQTT_LIVE_NODES.stiffnessMachine
            .topic === topic
    ) {
        return {
            ...previous,
            stiffnessMachine: {
                ...previous.stiffnessMachine,
                status: nextStatus,
                lastUpdated: now,
                lastMqttValue: lastValue,
            },
        };
    }

    const panelEntry = Object.entries(
        MQTT_LIVE_NODES.framePanels
    ).find(
        ([, config]) =>
            config.topic === topic
    );

    if (panelEntry) {
        const [panelId] = panelEntry;

        return {
            ...previous,
            framePanels:
                previous.framePanels.map(
                    (node) =>
                        node.id === panelId
                            ? {
                                  ...node,
                                  status:
                                      nextStatus,
                                  lastUpdated:
                                      now,
                                  lastMqttValue:
                                      lastValue,
                              }
                            : node
                ),
        };
    }

    return previous;
};
const StatusDot = ({ status }) => {
    const className =
        statusClass[status] || statusClass[STATUS.WARNING];

    return (
        <span
            className={`status-dot ${className}`}
            title={status}
        />
    );
};

const NodeCard = ({
    node,
    compact = false,
    independent = false,
}) => {
    if (!node) {
        return null;
    }

    const className =
        statusClass[node.status] ||
        statusClass[STATUS.WARNING];

    const shouldBlink =
        node.status === STATUS.OFFLINE ||
        node.status === STATUS.CRITICAL;

    return (
        <div
            className={[
                "node-card",
                className,
                compact ? "compact" : "",
                independent ? "independent" : "",
                shouldBlink ? "blink-disconnected" : "",
            ]
                .filter(Boolean)
                .join(" ")}
        >
            <div className="node-card-glow" />

            <StatusDot status={node.status} />

            <div className="node-content">
                <div className="node-type">
                    {independent
                        ? "Independent Sub Assembly"
                        : "Communication Node"}
                </div>

                <div className="node-name">{node.name}</div>

                <div className="node-status-row">
                    <span>Status</span>
                    <strong>{node.status}</strong>
                </div>

                <div className="node-details">
                    <div className="node-detail">
                        <span>IP Address</span>
                        <strong>{node.ip}</strong>
                    </div>


                    <div className="node-detail">
                        <span>Last Updated</span>
                        <strong>
                            {formatDateTime(node.lastUpdated)}
                        </strong>
                    </div>
                </div>
            </div>
        </div>
    );
};

const LinkEdge = ({
    title = "connected to",
    vertical = false,
}) => {
    return (
        <div
            className={`link-edge ${
                vertical ? "vertical" : ""
            }`}
        >
            <div className="link-label">{title}</div>

            <div className="link-line">
                <span className="link-packet" />
            </div>

            <div className="link-arrow">
                {vertical ? "↓" : "›"}
            </div>
        </div>
    );
};

const DeviceGroup = ({
    title,
    subtitle,
    nodes = [],
}) => {
    const groupStatus = getGroupStatus(nodes);
    const className =
        statusClass[groupStatus] ||
        statusClass[STATUS.WARNING];

    return (
        <div className={`device-group ${className}`}>
            <div className="device-group-header">
                <div>
                    <div className="device-group-title">
                        {title}
                    </div>

                    <div className="device-group-subtitle">
                        {subtitle}
                    </div>
                </div>

                <StatusDot status={groupStatus} />
            </div>

            <div className="device-grid">
                {nodes.map((node) => (
                    <NodeCard
                        key={node.id}
                        node={node}
                        compact
                    />
                ))}
            </div>
        </div>
    );
};

const HealthStatusTopologyPage_Frame = () => {
    const [healthData, setHealthData] =
        useState(createInitialData);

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
            console.error(
                "[HEALTH STATUS SAVE ERROR]",
                error
            );
        }
    }, [healthData]);

    useEffect(() => {
        let isMounted = true;
        let client = null;


        const topics = getMqttTopics();

        const updateMqttConnectionStatus = (
            status,
            message
        ) => {
            if (!isMounted) {
                return;
            }

            setMqttConnection((previous) => ({
                ...previous,
                status,
                message,
            }));
        };

        try {
            client = mqtt.connect(MQTT_BROKER_URL, {
                ...MQTT_OPTIONS,
                clientId: `operatex_frame_health_${Date.now()}_${Math.random()
                    .toString(16)
                    .slice(2)}`,
            });

            client.on("connect", () => {
                console.log(
                    "[FRAME MQTT CONNECTED]",
                    MQTT_BROKER_URL
                );

                updateMqttConnectionStatus(
                    STATUS.HEALTHY,
                    "MQTT Broker Connected"
                );

                client.subscribe(
                    topics,
                    { qos: 0 },
                    (error, granted) => {
                        if (error) {
                            console.error(
                                "[FRAME MQTT SUBSCRIBE ERROR]",
                                error
                            );

                            updateMqttConnectionStatus(
                                STATUS.CRITICAL,
                                `MQTT subscription failed: ${error.message}`
                            );

                            return;
                        }

                        console.log(
                            "[FRAME MQTT SUBSCRIBED]",
                            granted
                        );

                        setMqttConnection(
                            (previous) => ({
                                ...previous,
                                message: `Subscribed to ${topics.length} live topics`,
                            })
                        );
                    }
                );
            });

            client.on("message", (topic, payload) => {
    if (!isMounted) {
        return;
    }

    const rawValue =
        payload?.toString()?.trim() ?? "";

    console.log("[FRAME MQTT RECEIVED]", {
        topic,
        rawValue,
    });

    setHealthData((previous) => {
        return updateNodeByMqttTopic(
            previous,
            topic,
            rawValue
        );
    });

    setMqttConnection((previous) => ({
        ...previous,
        lastTopic: topic,
        lastValue: rawValue,
        message: `${topic} = ${rawValue}`,
    }));
});

            client.on("reconnect", () => {
                updateMqttConnectionStatus(
                    STATUS.WARNING,
                    "Reconnecting to MQTT broker..."
                );
            });

            client.on("offline", () => {
                updateMqttConnectionStatus(
                    STATUS.OFFLINE,
                    "MQTT broker offline"
                );
            });

            client.on("close", () => {
                if (!isMounted) {
                    return;
                }

                updateMqttConnectionStatus(
                    STATUS.OFFLINE,
                    "MQTT connection closed"
                );
            });

            client.on("error", (error) => {
                console.error(
                    "[FRAME MQTT ERROR]",
                    error
                );

                updateMqttConnectionStatus(
                    STATUS.CRITICAL,
                    `MQTT error: ${error.message}`
                );
            });
        } catch (error) {
            updateMqttConnectionStatus(
                STATUS.CRITICAL,
                `MQTT initialization failed: ${error.message}`
            );
        }

        return () => {
            isMounted = false;

            if (client) {
                client.removeAllListeners();
                client.end(true);
            }
        };
    }, []);

    const overallStatus = useMemo(
        () => getOverallStatus(healthData),
        [healthData]
    );

    const summary = useMemo(
        () => getSummary(healthData),
        [healthData]
    );

    const overallClass =
        statusClass[overallStatus] ||
        statusClass[STATUS.WARNING];

    const mqttClass =
        statusClass[mqttConnection.status] ||
        statusClass[STATUS.WARNING];

    return (
        <div className="topology-page">
            <style>{`
                * {
                    box-sizing: border-box;
                }

                .topology-page {
                    min-height: 100vh;
                    padding: 24px;
                    background:
                        radial-gradient(
                            circle at top left,
                            rgba(219, 153, 65, 0.12),
                            transparent 30%
                        ),
                        linear-gradient(
                            135deg,
                            #eef2f7 0%,
                            #f8fafc 100%
                        );
                    font-family:
                        "Montserrat",
                        Arial,
                        sans-serif;
                    color: #111827;
                }

                .ot-downstream-section {
    position: relative;
    margin-bottom: 28px;
    padding: 18px;
    border-radius: 26px;
    background:
        linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.075),
            rgba(255, 255, 255, 0.03)
        );
    border:
        1px solid
        rgba(255, 255, 255, 0.09);
}

.ot-downstream-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    padding-bottom: 13px;
    margin-bottom: 16px;
    border-bottom:
        1px solid
        rgba(255, 255, 255, 0.08);
}

.ot-downstream-title {
    color: #ffcf8a;
    font-size: 15px;
    font-weight: 900;
    letter-spacing: 0.5px;
    text-transform: uppercase;
}

.ot-downstream-subtitle {
    margin-top: 5px;
    color: #96a8ba;
    font-size: 11px;
    font-weight: 700;
}

.ot-downstream-grid {
    display: grid;
    grid-template-columns:
        minmax(320px, 1fr)
        minmax(230px, 0.65fr);
    gap: 20px;
    align-items: stretch;
}

.data-logger-grid {
    display: grid;
    grid-template-columns:
        repeat(2, minmax(180px, 1fr));
    gap: 12px;
}

.master-plc-container {
    display: flex;
    align-items: center;
}

.master-plc-container .node-card {
    width: 100%;
}

@media (max-width: 980px) {
    .ot-downstream-grid {
        grid-template-columns: 1fr;
    }

    .data-logger-grid {
        grid-template-columns: 1fr;
    }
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
                    background: rgba(255, 255, 255, 0.06);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                }

                .hierarchy-arrow {
                    color: #db9941;
                    font-size: 18px;
                    font-weight: 900;
                }

                .frame-main-flow {
                    width: 100%;
                    display: grid;
                    grid-template-columns:
                        minmax(210px, 1fr)
                        minmax(46px, 72px)
                        minmax(210px, 1fr)
                        minmax(46px, 72px)
                        minmax(230px, 1fr)
                        minmax(46px, 72px)
                        minmax(320px, 1.55fr)
                        minmax(46px, 72px)
                        minmax(230px, 1fr);
                    align-items: center;
                    gap: 0;
                }

                .frame-main-flow .device-group {
                    min-height: 420px;
                }

                .frame-data-logger-wrapper {
                    width: 100%;
                }

                .frame-data-logger-wrapper .node-card {
                    width: 100%;
                }

                .frame-stiffness-section {
                    position: relative;
                    margin-top: 26px;
                    padding: 18px;
                    overflow: hidden;
                    border-radius: 26px;
                    background:
                        linear-gradient(
                            135deg,
                            rgba(255, 255, 255, 0.075),
                            rgba(255, 255, 255, 0.03)
                        );
                    border: 1px solid rgba(255, 255, 255, 0.09);
                    box-shadow: 0 16px 34px rgba(0, 0, 0, 0.2);
                }

                .frame-stiffness-header {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 12px;
                    padding-bottom: 13px;
                    margin-bottom: 16px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                }

                .frame-stiffness-title {
                    color: #ffcf8a;
                    font-size: 15px;
                    font-weight: 900;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }

                .frame-stiffness-subtitle {
                    margin-top: 5px;
                    color: #96a8ba;
                    font-size: 11px;
                    font-weight: 700;
                }

                .frame-stiffness-content {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }

                .frame-stiffness-content .node-card {
                    width: 100%;
                    max-width: 430px;
                }

                .topology-shell {
                    min-height: calc(100vh - 48px);
                    padding: 24px;
                    border-radius: 30px;
                    color: #ffffff;
                    background:
                        linear-gradient(
                            rgba(255, 255, 255, 0.035) 1px,
                            transparent 1px
                        ),
                        linear-gradient(
                            90deg,
                            rgba(255, 255, 255, 0.035) 1px,
                            transparent 1px
                        ),
                        radial-gradient(
                            circle at top left,
                            rgba(219, 153, 65, 0.17),
                            transparent 34%
                        ),
                        linear-gradient(
                            135deg,
                            #07111d 0%,
                            #101928 48%,
                            #0b1220 100%
                        );
                    background-size:
                        28px 28px,
                        28px 28px,
                        auto,
                        auto;
                    border: 1px solid
                        rgba(255, 255, 255, 0.08);
                    box-shadow:
                        0 18px 45px
                        rgba(0, 0, 0, 0.22);
                }

                .topology-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 20px;
                    margin-bottom: 18px;
                }

                .topology-eyebrow {
                    display: inline-block;
                    margin-bottom: 7px;
                    color: #db9941;
                    font-size: 12px;
                    font-weight: 900;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                }

                .topology-title {
                    margin: 0;
                    color: #ffffff;
                    font-size: clamp(22px, 2vw, 30px);
                    font-weight: 900;
                }

                .topology-description {
                    max-width: 850px;
                    margin: 8px 0 0;
                    color: #aebccc;
                    font-size: 13px;
                    line-height: 1.6;
                }

                .overall-pill,
                .mqtt-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 9px;
                    padding: 10px 15px;
                    border-radius: 999px;
                    font-size: 12px;
                    font-weight: 850;
                    border: 1px solid transparent;
                }

                .overall-pill.healthy,
                .mqtt-pill.healthy {
                    color: #86efac;
                    background: rgba(34, 197, 94, 0.14);
                    border-color:
                        rgba(34, 197, 94, 0.32);
                }

                .overall-pill.warning,
                .mqtt-pill.warning {
                    color: #fde047;
                    background:
                        rgba(245, 158, 11, 0.14);
                    border-color:
                        rgba(245, 158, 11, 0.32);
                }

                .overall-pill.critical,
                .mqtt-pill.critical {
                    color: #fca5a5;
                    background:
                        rgba(239, 68, 68, 0.14);
                    border-color:
                        rgba(239, 68, 68, 0.32);
                }

                .overall-pill.offline,
                .mqtt-pill.offline {
                    color: #cbd5e1;
                    background:
                        rgba(148, 163, 184, 0.14);
                    border-color:
                        rgba(148, 163, 184, 0.32);
                }

                .summary-row {
                    display: grid;
                    grid-template-columns:
                        repeat(5, minmax(120px, 1fr));
                    gap: 12px;
                    margin-bottom: 16px;
                }

                .summary-card {
                    padding: 13px 15px;
                    border-radius: 17px;
                    background:
                        rgba(255, 255, 255, 0.055);
                    border:
                        1px solid
                        rgba(255, 255, 255, 0.08);
                }

                .summary-card span {
                    display: block;
                    margin-bottom: 5px;
                    color: #94a7bb;
                    font-size: 10px;
                    font-weight: 850;
                    letter-spacing: 0.6px;
                    text-transform: uppercase;
                }

                .summary-card strong {
                    color: #ffffff;
                    font-size: 23px;
                    font-weight: 900;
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

                .mqtt-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 14px;
                    padding: 12px 14px;
                    margin-bottom: 20px;
                    border-radius: 16px;
                    color: #c8d3df;
                    background:
                        rgba(255, 255, 255, 0.045);
                    border:
                        1px solid
                        rgba(255, 255, 255, 0.075);
                    font-size: 12px;
                }

                .mqtt-last-message {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .topology-common-flow {
                    display: grid;
                    grid-template-columns:
                        minmax(230px, 1fr)
                        minmax(55px, 90px)
                        minmax(230px, 1fr);
                    align-items: center;
                    max-width: 760px;
                    margin: 0 auto 28px;
                }

                .branch-separator {
                    position: relative;
                    height: 46px;
                    margin-bottom: 10px;
                }

                .branch-separator::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 50%;
                    width: 2px;
                    height: 22px;
                    transform: translateX(-50%);
                    background:
                        linear-gradient(
                            to bottom,
                            #db9941,
                            rgba(219, 153, 65, 0.25)
                        );
                }

                .branch-separator::after {
                    content: "";
                    position: absolute;
                    top: 21px;
                    left: 25%;
                    right: 25%;
                    height: 2px;
                    background:
                        linear-gradient(
                            to right,
                            rgba(219, 153, 65, 0.15),
                            #db9941,
                            rgba(219, 153, 65, 0.15)
                        );
                }

                .topology-branches {
                    display: grid;
                    grid-template-columns:
                        minmax(650px, 2fr)
                        minmax(300px, 0.9fr);
                    gap: 20px;
                    align-items: stretch;
                }

                .topology-branch {
                    position: relative;
                    padding: 18px;
                    overflow: hidden;
                    border-radius: 26px;
                    background:
                        linear-gradient(
                            135deg,
                            rgba(255, 255, 255, 0.075),
                            rgba(255, 255, 255, 0.03)
                        );
                    border:
                        1px solid
                        rgba(255, 255, 255, 0.09);
                    box-shadow:
                        0 16px 34px
                        rgba(0, 0, 0, 0.2);
                }

                .topology-branch::before {
                    content: "";
                    position: absolute;
                    inset: 0;
                    background-image:
                        linear-gradient(
                            rgba(255, 255, 255, 0.025)
                                1px,
                            transparent 1px
                        ),
                        linear-gradient(
                            90deg,
                            rgba(255, 255, 255, 0.025)
                                1px,
                            transparent 1px
                        );
                    background-size: 18px 18px;
                    pointer-events: none;
                }

                .branch-header {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 12px;
                    padding-bottom: 13px;
                    margin-bottom: 16px;
                    border-bottom:
                        1px solid
                        rgba(255, 255, 255, 0.08);
                }

                .branch-title {
                    color: #ffcf8a;
                    font-size: 15px;
                    font-weight: 900;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }

                .branch-subtitle {
                    margin-top: 5px;
                    color: #96a8ba;
                    font-size: 11px;
                    font-weight: 700;
                }

                .frame-branch-flow {
                    position: relative;
                    z-index: 2;
                    display: grid;
                    grid-template-columns:
                        minmax(225px, 0.8fr)
                        minmax(55px, 85px)
                        minmax(390px, 1.6fr);
                    align-items: center;
                }

                .stiffness-branch-content {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 430px;
                }

                .node-card {
                    position: relative;
                    min-height: 170px;
                    padding: 18px;
                    overflow: hidden;
                    border-radius: 23px;
                    background:
                        linear-gradient(
                            135deg,
                            rgba(255, 255, 255, 0.11),
                            rgba(255, 255, 255, 0.045)
                        ),
                        radial-gradient(
                            circle at top right,
                            rgba(255, 255, 255, 0.13),
                            transparent 38%
                        );
                    border:
                        1px solid
                        rgba(255, 255, 255, 0.12);
                    box-shadow:
                        0 18px 38px
                            rgba(0, 0, 0, 0.24),
                        inset 0 1px 0
                            rgba(255, 255, 255, 0.12);
                    transition:
                        transform 0.25s ease,
                        border-color 0.25s ease;
                }

                .node-card:hover {
                    transform: translateY(-4px);
                }

                .node-card::before {
                    content: "";
                    position: absolute;
                    inset: 0;
                    background-image:
                        linear-gradient(
                            rgba(255, 255, 255, 0.032)
                                1px,
                            transparent 1px
                        ),
                        linear-gradient(
                            90deg,
                            rgba(255, 255, 255, 0.032)
                                1px,
                            transparent 1px
                        );
                    background-size: 18px 18px;
                    opacity: 0.5;
                    pointer-events: none;
                }

                .node-card::after {
                    content: "";
                    position: absolute;
                    top: 18px;
                    bottom: 18px;
                    left: 0;
                    width: 5px;
                    border-radius: 0 999px 999px 0;
                }

                .node-card.healthy::after {
                    background: #22c55e;
                    box-shadow:
                        0 0 24px
                        rgba(34, 197, 94, 0.9);
                }

                .node-card.warning::after {
                    background: #f59e0b;
                    box-shadow:
                        0 0 24px
                        rgba(245, 158, 11, 0.9);
                }

                .node-card.critical::after {
                    background: #ef4444;
                    box-shadow:
                        0 0 24px
                        rgba(239, 68, 68, 0.9);
                }

                .node-card.offline::after {
                    background: #94a3b8;
                    box-shadow:
                        0 0 24px
                        rgba(148, 163, 184, 0.9);
                }

                .node-card.compact {
                    min-height: 185px;
                    padding: 13px;
                    border-radius: 18px;
                }

                .node-card.independent {
                    width: 100%;
                    max-width: 390px;
                    border-color:
                        rgba(219, 153, 65, 0.32);
                    background:
                        linear-gradient(
                            135deg,
                            rgba(219, 153, 65, 0.16),
                            rgba(255, 255, 255, 0.045)
                        ),
                        radial-gradient(
                            circle at top right,
                            rgba(219, 153, 65, 0.2),
                            transparent 42%
                        );
                }

                .node-card-glow {
                    position: absolute;
                    right: -30%;
                    bottom: -45%;
                    left: -30%;
                    height: 70%;
                    background:
                        radial-gradient(
                            circle,
                            rgba(255, 255, 255, 0.12),
                            transparent 70%
                        );
                    pointer-events: none;
                }

                .node-content {
                    position: relative;
                    z-index: 2;
                    padding-right: 17px;
                }

                .node-type {
                    margin-bottom: 6px;
                    color: #8fa1b6;
                    font-size: 9px;
                    font-weight: 850;
                    letter-spacing: 0.9px;
                    text-transform: uppercase;
                }

                .node-name {
                    margin-bottom: 12px;
                    color: #ffffff;
                    font-size: 18px;
                    font-weight: 900;
                    line-height: 1.25;
                }

                .node-card.compact .node-name {
                    font-size: 14px;
                }

                .node-status-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 10px;
                    padding: 7px 9px;
                    margin-bottom: 9px;
                    border-radius: 10px;
                    background:
                        rgba(0, 0, 0, 0.18);
                    border:
                        1px solid
                        rgba(255, 255, 255, 0.07);
                }

                .node-status-row span {
                    color: #8fa1b6;
                    font-size: 9px;
                    font-weight: 850;
                    text-transform: uppercase;
                }

                .node-status-row strong {
                    color: #ffffff;
                    font-size: 10px;
                    font-weight: 900;
                }

                .node-details {
                    display: grid;
                    grid-template-columns:
                        repeat(2, minmax(0, 1fr));
                    gap: 8px;
                }

                .node-card.compact .node-details {
                    grid-template-columns: 1fr;
                }

                .node-detail {
                    min-width: 0;
                    padding: 7px 8px;
                    border-radius: 10px;
                    background:
                        rgba(0, 0, 0, 0.18);
                    border:
                        1px solid
                        rgba(255, 255, 255, 0.07);
                }

                .node-detail span {
                    display: block;
                    margin-bottom: 4px;
                    color: #8fa1b6;
                    font-size: 8px;
                    font-weight: 850;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }

                .node-detail strong {
                    display: block;
                    overflow-wrap: anywhere;
                    color: #dbe4ef;
                    font-family:
                        Consolas,
                        "Courier New",
                        monospace;
                    font-size: 9px;
                    font-weight: 850;
                    line-height: 1.35;
                }

                .status-dot {
                    display: inline-block;
                    width: 11px;
                    height: 11px;
                    border-radius: 50%;
                    animation:
                        pulse-dot 1.4s infinite;
                }

                .node-card > .status-dot {
                    position: absolute;
                    z-index: 3;
                    top: 16px;
                    right: 16px;
                }

                .status-dot.healthy {
                    background: #22c55e;
                    box-shadow:
                        0 0 0 6px
                            rgba(34, 197, 94, 0.13),
                        0 0 22px
                            rgba(34, 197, 94, 0.8);
                }

                .status-dot.warning {
                    background: #f59e0b;
                    box-shadow:
                        0 0 0 6px
                            rgba(245, 158, 11, 0.14),
                        0 0 22px
                            rgba(245, 158, 11, 0.8);
                }

                .status-dot.critical {
                    background: #ef4444;
                    box-shadow:
                        0 0 0 6px
                            rgba(239, 68, 68, 0.14),
                        0 0 22px
                            rgba(239, 68, 68, 0.8);
                }

                .status-dot.offline {
                    background: #94a3b8;
                    box-shadow:
                        0 0 0 6px
                            rgba(148, 163, 184, 0.14),
                        0 0 22px
                            rgba(148, 163, 184, 0.8);
                }

                .device-group {
                    position: relative;
                    min-height: 420px;
                    padding: 15px;
                    overflow: hidden;
                    border-radius: 23px;
                    background:
                        linear-gradient(
                            135deg,
                            rgba(255, 255, 255, 0.085),
                            rgba(255, 255, 255, 0.035)
                        );
                    border:
                        1px solid
                        rgba(255, 255, 255, 0.1);
                }

                .device-group::after {
                    content: "";
                    position: absolute;
                    top: 0;
                    right: 0;
                    left: 0;
                    height: 4px;
                }

                .device-group.healthy::after {
                    background: #22c55e;
                }

                .device-group.warning::after {
                    background: #f59e0b;
                }

                .device-group.critical::after {
                    background: #ef4444;
                }

                .device-group.offline::after {
                    background: #94a3b8;
                }

                .device-group-header {
                    position: relative;
                    z-index: 2;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 12px;
                    padding-bottom: 12px;
                    margin-bottom: 13px;
                    border-bottom:
                        1px solid
                        rgba(255, 255, 255, 0.08);
                }

                .device-group-title {
                    color: #ffffff;
                    font-size: 15px;
                    font-weight: 900;
                }

                .device-group-subtitle {
                    margin-top: 4px;
                    color: #9fb0c2;
                    font-size: 10px;
                    font-weight: 700;
                }

                .device-grid {
                    position: relative;
                    z-index: 2;
                    display: grid;
                    grid-template-columns:
                        repeat(
                            auto-fit,
                            minmax(150px, 1fr)
                        );
                    gap: 10px;
                }

                .link-edge {
                    position: relative;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 80px;
                }

                .link-label {
                    position: absolute;
                    top: 0;
                    left: 50%;
                    padding: 5px 8px;
                    transform: translateX(-50%);
                    border-radius: 999px;
                    color: #ffcf8a;
                    background:
                        rgba(219, 153, 65, 0.12);
                    border:
                        1px solid
                        rgba(219, 153, 65, 0.28);
                    font-size: 9px;
                    font-weight: 850;
                    white-space: nowrap;
                }

                .link-line {
                    position: relative;
                    width: 100%;
                    max-width: 72px;
                    height: 2px;
                    border-radius: 999px;
                    background:
                        linear-gradient(
                            to right,
                            rgba(219, 153, 65, 0.1),
                            rgba(219, 153, 65, 0.9),
                            rgba(219, 153, 65, 0.1)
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
                    box-shadow:
                        0 0 18px
                        rgba(219, 153, 65, 0.95);
                    animation:
                        packet-move 1.8s linear infinite;
                }

                .link-arrow {
                    margin-left: -3px;
                    color: #db9941;
                    font-size: 34px;
                    font-weight: 300;
                }

                .blink-disconnected {
                    animation:
                        disconnected-blink
                        1s ease-in-out infinite;
                }

                @keyframes pulse-dot {
                    0%,
                    100% {
                        opacity: 0.45;
                        transform: scale(0.86);
                    }

                    50% {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                @keyframes packet-move {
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

                @keyframes disconnected-blink {
                    0%,
                    100% {
                        border-color:
                            rgba(255, 255, 255, 0.12);
                        box-shadow:
                            0 18px 38px
                                rgba(0, 0, 0, 0.24),
                            0 0 0
                                rgba(239, 68, 68, 0);
                    }

                    50% {
                        border-color:
                            rgba(239, 68, 68, 0.75);
                        box-shadow:
                            0 18px 38px
                                rgba(0, 0, 0, 0.24),
                            0 0 28px
                                rgba(239, 68, 68, 0.7);
                    }
                }

                @media (max-width: 1400px) {
                    .frame-main-flow {
                        display: flex;
                        flex-direction: column;
                        align-items: stretch;
                        gap: 14px;
                    }

                    .frame-main-flow .link-edge {
                        width: 100%;
                        height: 58px;
                        flex-direction: column;
                    }

                    .frame-main-flow .link-label {
                        position: static;
                        transform: none;
                    }

                    .frame-main-flow .link-line {
                        width: 2px;
                        height: 28px;
                        margin-top: 5px;
                        background:
                            linear-gradient(
                                to bottom,
                                rgba(219, 153, 65, 0.1),
                                rgba(219, 153, 65, 0.9),
                                rgba(219, 153, 65, 0.1)
                            );
                    }

                    .frame-main-flow .link-packet {
                        top: 0;
                        left: 50%;
                        transform: translateX(-50%);
                    }

                    .frame-main-flow .link-arrow {
                        margin: 0;
                        transform: rotate(90deg);
                    }

                    .frame-main-flow .node-card,
                    .frame-main-flow .device-group {
                        width: 100%;
                    }
                }

                @media (max-width: 1300px) {
                    .topology-branches {
                        grid-template-columns: 1fr;
                    }

                    .stiffness-branch-content {
                        min-height: 260px;
                    }
                }

                @media (max-width: 980px) {
                    .topology-common-flow,
                    .frame-branch-flow {
                        display: flex;
                        flex-direction: column;
                        gap: 14px;
                    }

                    .link-edge {
                        width: 100%;
                        height: 58px;
                        flex-direction: column;
                    }

                    .link-label {
                        position: static;
                        transform: none;
                    }

                    .link-line {
                        width: 2px;
                        height: 28px;
                        margin-top: 5px;
                        background:
                            linear-gradient(
                                to bottom,
                                rgba(219, 153, 65, 0.1),
                                rgba(219, 153, 65, 0.9),
                                rgba(219, 153, 65, 0.1)
                            );
                    }

                    .link-packet {
                        top: 0;
                        left: 50%;
                        transform: translateX(-50%);
                    }

                    .link-arrow {
                        margin: 0;
                        transform: rotate(90deg);
                    }

                    .node-card,
                    .device-group {
                        width: 100%;
                    }

                    .summary-row {
                        grid-template-columns:
                            repeat(2, minmax(120px, 1fr));
                    }
                }

                @media (max-width: 700px) {
                    .topology-page {
                        padding: 11px;
                    }

                    .topology-shell {
                        min-height: calc(100vh - 22px);
                        padding: 15px;
                        border-radius: 21px;
                    }

                    .topology-header,
                    .mqtt-toolbar {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .summary-row {
                        grid-template-columns: 1fr;
                    }

                    .topology-branch {
                        padding: 13px;
                    }

                    .node-details {
                        grid-template-columns: 1fr;
                    }

                    .device-grid {
                        grid-template-columns: 1fr;
                    }

                    .mqtt-last-message {
                        white-space: normal;
                    }
                }
            `}</style>

            <div className="topology-shell">
                <div className="topology-header">
                    <div>
                        <span className="topology-eyebrow">
                            Live System Monitoring
                        </span>

                        <h2 className="topology-title">
                            Frame Line 1 and Sub Assembly
                            Communication Health
                        </h2>

                        
                    </div>

                    <div
                        className={`overall-pill ${overallClass}`}
                    >
                        <StatusDot status={overallStatus} />

                        <span>Overall:</span>

                        <strong>{overallStatus}</strong>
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
                        Frame Master PLC
                    </span>

                    <span className="hierarchy-arrow">→</span>

                    <span className="hierarchy-chip">
                        Frame Data Concentrators
                    </span>

                    <span className="hierarchy-arrow">→</span>

                    <span className="hierarchy-chip">
                        Frame Data Logger
                    </span>
                </div>

                <div className="frame-main-flow">
                    <NodeCard node={healthData.itServer} />

                    <LinkEdge title="connected to" />

                    <NodeCard node={healthData.otServer} />

                    <LinkEdge title="connected to" />

                    <NodeCard
                        node={healthData.frameMasterPanel}
                    />

                    <LinkEdge title="connected to" />

                    <DeviceGroup
                        title="Frame Data Concentrators"
                        subtitle="6 concentrators connected with the Frame Master PLC"
                        nodes={healthData.framePanels}
                    />

                    <LinkEdge title="connected to" />

                    <div className="frame-data-logger-wrapper">
                        <NodeCard
                            node={healthData.dataLoggers[0]}
                        />
                    </div>
                </div>

                <section className="frame-stiffness-section">
                    <div className="frame-stiffness-header">
                        <div>
                            <div className="frame-stiffness-title">
                                Independent Sub Assembly
                            </div>

                            <div className="frame-stiffness-subtitle">
                                Stiffness Machine is separate from
                                the Frame Master PLC and Data
                                Concentrator chain
                            </div>
                        </div>

                        <StatusDot
                            status={
                                healthData.stiffnessMachine.status
                            }
                        />
                    </div>

                    <div className="frame-stiffness-content">
                        <NodeCard
                            node={healthData.stiffnessMachine}
                            independent
                        />
                    </div>
                </section>
                </div>
            </div>
      
    );
};

export default HealthStatusTopologyPage_Frame;