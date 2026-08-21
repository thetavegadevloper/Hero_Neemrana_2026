const ping = require("ping");
const mqtt = require("mqtt");
require("dotenv").config();

const client = mqtt.connect({
    host: process.env.MQTT_HOST,
    port: Number(process.env.MQTT_PORT),
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    protocol: "mqtt",
});

const DEVICES = [
    {
        name: "IT Server",
        ip: "localhost",
        topic: "IT_SERVER",
    },
    {
        name: "OT Server",
        ip: "192.168.102.6",
        topic: "OT_SERVER",
    },
];

const lastStatus = {};
let intervalStarted = false;

async function publishHealth() {
    for (const device of DEVICES) {
        let payload = "0";

        try {
            const result = await ping.promise.probe(device.ip, {
                timeout: 2,
            });

            payload = result.alive ? "1" : "0";

            
        } catch (err) {
            console.error(err);
        }

        // Publish only if status changed
if (lastStatus[device.topic] !== payload) {

    if (client.connected) {
        client.publish(
            device.topic,
            payload,
            {
                qos: 1,
                retain: true,
            },
            () => {
                
            }
        );
    }

    lastStatus[device.topic] = payload;
}
    }
}

function startNetworkHealthService() {
    client.on("connect", () => {


    publishHealth();

    if (!intervalStarted) {
        intervalStarted = true;
        setInterval(publishHealth, 5000);
    }
});

    client.on("error", (err) => {
        console.error(err);
    });
}

module.exports = {
    startNetworkHealthService,
};