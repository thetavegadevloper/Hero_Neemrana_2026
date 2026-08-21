

const ping = require("ping");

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

const checkNetworkHealth = async (req, res) => {
    try {
        const results = await Promise.all(
            DEVICES.map(async (device) => {
                try {
                    const result = await ping.promise.probe(device.ip, {
                        timeout: 2,
                    });

                    return {
                        name: device.name,
                        ip: device.ip,
                        topic: device.topic,
                        online: result.alive,
                        status: result.alive ? 1 : 0,
                        responseTime: result.time,
                    };
                } catch (err) {
                    return {
                        name: device.name,
                        ip: device.ip,
                        topic: device.topic,
                        online: false,
                        status: 0,
                        responseTime: null,
                        error: err.message,
                    };
                }
            })
        );

        res.status(200).json(results);
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

module.exports = {
    checkNetworkHealth,
};