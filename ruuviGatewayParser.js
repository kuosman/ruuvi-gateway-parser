'use strict';
const moment = require('moment');
const { parse } = require('./decoder/parser');

function sortSensors(sensors) {
    /*
    for (var i = 0; i < sensors.length; i++) {
        if (!sensors[i].name) {
            let splitMac = sensors[i].sensor.split(':');
            sensors[i].name = 'Ruuvi ' + splitMac[4] + splitMac[5];
        }
        sensors[i].name = sensors[i].name.substring(
            0,
            pjson.settings.sensorNameMaxLength,
        );
    }*/
    // order sensors by name
    sensors.sort(function (a, b) {
        var textA = a.name.toUpperCase();
        var textB = b.name.toUpperCase();
        return textA < textB ? -1 : textA > textB ? 1 : 0;
    });
    return sensors;
}

function cleanUnneccesaryFields(sensor) {
    const notNeed = [
        'measurements',
        'subscription',
        'owner',
        'public',
        'canShare',
        'offsetTemperature',
        'offsetHumidity',
        'offsetPressure',
        'customProfile',
        'lastUpdated',
        'latestTimeStamp',
    ];
    notNeed.forEach((n) => {
        delete sensor[n];
    });
}

function getAqiText(aqi) {
    if (aqi >= 90) {
        return 'excellent';
    } else if (aqi >= 80) {
        return 'good';
    } else if (aqi >= 50) {
        return 'moderate';
    } else if (aqi >= 10) {
        return 'poor';
    } else return 'very_poor';
}

function cleanNotTodayMeasurements(apiResponse) {
    function isTodayEvent(sensor) {
        const time = new Date(sensor.measurement.timestamp);
        const isSameDayMeasurement = moment(time * 1000).isSame(
            moment(),
            'day',
        );
        return isSameDayMeasurement;
    }
    apiResponse.data.sensors = apiResponse.data.sensors.filter(isTodayEvent);
}

function parseGatewayResponse(apiResponse) {
    if (!apiResponse || !apiResponse.data || !apiResponse.data.sensors)
        return {};
    apiResponse.data.sensors.forEach((x) => {
        parse(x);
        const m = x.measurements[0];
        const time = new Date(m.timestamp);

        if (m.parsed) {
            m.parsed = {
                ...m.parsed,
                timestamp: m.timestamp,
                timestampString: moment(time * 1000).format('DD.MM.YYYY HH:mm'),
                isTodayMeasurement: moment(time * 1000).isSame(moment(), 'day'),
            };
            if (m.parsed.aqi) {
                // is ruuvi air
                m.parsed.aqiText = getAqiText(m.parsed.aqi);
            }
            x.measurement = m.parsed;
        }
        cleanUnneccesaryFields(x);
    });

    cleanNotTodayMeasurements(apiResponse);

    if (apiResponse.data && apiResponse.data.sensors.length > 0) {
        apiResponse.data.sensors = sortSensors(apiResponse.data.sensors);
    }
}

module.exports = { parseGatewayResponse };
