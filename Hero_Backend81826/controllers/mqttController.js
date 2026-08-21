const mqtt = require("mqtt");

/* ===============================
   MQTT CONNECTION (INSIDE CONTROLLER)
================================ */
const mqttClient = mqtt.connect("mqtt://localhost:1883");

// latest data per topic
const topicDataMap = {};

// pending HTTP responses per topic
const pendingRequests = {};

// track subscribed topics
const subscribedTopics = new Set();

mqttClient.on("connect", () => {
 
});

mqttClient.on("error", (err) => {
  // console.error("❌ MQTT error:", err);
});

/* ===============================
   SINGLE MQTT MESSAGE HANDLER
================================ */
mqttClient.on("message", (topic, message) => {
  const payload = message.toString();

 

  // cache latest data
  topicDataMap[topic] = {
    data: payload,
    receivedAt: new Date()
  };

  // respond to pending HTTP requests for this topic
  if (pendingRequests[topic]) {
    pendingRequests[topic].forEach(res => {
      res.json({
        success: true,
        topic,
        data: payload,
        receivedAt: new Date(),
        source: "live"
      });
    });

    delete pendingRequests[topic];
  }
});

/* ===============================
   CONTROLLER METHOD
================================ */
exports.listenTopic = (req, res) => {
  const { topic } = req.body;

  if (!topic) {
    return res.status(400).json({
      success: false,
      message: "topic is required"
    });
  }

  // subscribe only once per topic
  if (!subscribedTopics.has(topic)) {
    mqttClient.subscribe(topic);
    subscribedTopics.add(topic);
   
  }

  // if cached data exists, return immediately
  if (topicDataMap[topic]) {
    return res.json({
      success: true,
      topic,
      data: topicDataMap[topic].data,
      receivedAt: topicDataMap[topic].receivedAt,
      source: "cache"
    });
  }

  // otherwise queue the request
  if (!pendingRequests[topic]) {
    pendingRequests[topic] = [];
  }
  pendingRequests[topic].push(res);

  // timeout safety
  setTimeout(() => {
    if (pendingRequests[topic]) {
      pendingRequests[topic] = pendingRequests[topic].filter(r => r !== res);

      res.status(408).json({
        success: false,
        message: "No data received on topic"
      });
    }
  }, 1000); // 1 second
};



exports.publishTopic = (req, res) => {
  const { topic, data } = req.body;

  if (!topic || !data) {
    return res.status(400).json({
      success: false,
      message: "topic and data are required"
    });
  }

  // publish data to topic
  mqttClient.publish(topic, JSON.stringify(data), { qos: 0 }, (err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Failed to publish data"
      });
    }

  

    return res.json({
      success: true,
      message: "Data published successfully",
      topic,
      data
    });
  });
};