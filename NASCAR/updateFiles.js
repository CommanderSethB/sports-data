const fs = require('fs');
const CUP_SERIES_ID = 1;
const CUP_SERIES_ABBR = "NCS";
const CUP_SERIES_NAME = "Cup Series";
const BUSCH_SERIES_ID = 2;
const BUSCH_SERIES_ABBR = "NOAPS";
const BUSCH_SERIES_NAME = "O'Reilly Auto Parts Series";
const TRUCK_SERIES_ID = 3;
const TRUCK_SERIES_ABBR = "NCTS";
const TRUCK_SERIES_NAME = "Craftsman Truck Series";
const SEASON = 2026;
const SCHEDULE_URL_BASE = "https://cf.nascar.com/cacher/";
const SCHEDULE_URL_END = "/race_list_basic.json";
const RACE_DATA_URL_START = "https://cf.nascar.com/loopstats/prod/";
const RACE_DATA_URL_END = ".json";
const STAGE_DATA_URL_START = "https://cf.nascar.com/cacher/";
const STAGE_DATA_URL_END = "/weekend-feed.json";
const TODAY = new Date();
const NOT_FOUND_ERROR = 0.0000;

const WEIGHT_LAPS_RUN = 1.0;
const WEIGHT_TOP_15_LAPS = 1.5;
const WEIGHT_LEAD_LAPS = 2.0;
const WEIGHT_FAST_LAPS = 1.75;
const WEIGHT_CUP = 0.8;
const WEIGHT_BUSCH = 0.15;
const WEIGHT_TRUCK = 0.05;

main();

async function main(){
    console.log("NASCAR: Fetching new schedule...");
    await fetchSchedule();
    console.log("NASCAR: Fetching race data...");
    await fetchRaceData();
    console.log("NASCAR: Building results tables...");
    buildResults();
    console.log("NASCAR: Building power rankings...");
    buildPowerRankings();
    console.log("NASCAR: All files updated successfully.");
}

// This function hits up NASCAR's API to fetch the schedule json, 
async function fetchSchedule(season = SEASON) {
    let schedule = {};
    let cupSchedule = [];
    let buschSchedule = [];
    let truckSchedule = [];

    // Try: Fetch the json and record information
    try {
        for(let series = 1; series <= 3; series++){
            let url = `${SCHEDULE_URL_BASE}${season}/${series}${SCHEDULE_URL_END}`;
            let res = await fetch(url);
            let data = await res.json(); // FIXED: Added await here

            // Depending on NASCAR's structure, data might be an array or an object of races.
            // If data is an array, standard for...of or .forEach is cleaner:
            for(let raceItem of data) {
                let seriesID = raceItem.series_id;
                let seriesName = convertSeriesAbbr(parseInt(raceItem.series_id));
                let raceID = raceItem.race_id;
                let raceDate = raceItem.race_date ? new Date(raceItem.race_date) : "";
                let raceName = raceItem.race_name;
                let raceType = convertRaceType(String(raceItem.race_type_id));
                let trackName = raceItem.track_name;
                let schedDist = raceItem.scheduled_distance;
                let actDist = raceItem.actual_distance;
                let schedLaps = raceItem.scheduled_laps;
                let actLaps = raceItem.actual_laps;
                let s1Laps = raceItem.stage_1_laps;
                let s2Laps = raceItem.stage_2_laps;
                let s3Laps = raceItem.stage_3_laps;
                let numEntries = raceItem.number_of_cars_in_field;
                let poleWinnerID = raceItem.pole_winner_driver_id;
                let poleSpeed = raceItem.pole_winner_speed;
                let leadChanges = raceItem.number_of_lead_changes;
                let numLeaders = raceItem.number_of_leaders;
                let numCautions = raceItem.number_of_cautions;
                let cautionLaps = raceItem.number_of_caution_laps;

                switch(parseInt(seriesID)){
                    case CUP_SERIES_ID: 
                        cupSchedule.push({
                            'Series ID': seriesID,
                            'Series': seriesName,
                            'Race ID': raceID,
                            'Date': raceDate,
                            'Type': raceType,
                            'Race Name': raceName,
                            'Track': trackName,
                            'Scheduled Distance': schedDist,
                            'Actual Distance': actDist,
                            'Scheduled Laps': schedLaps,
                            'Actual Laps': actLaps,
                            'Stg 1': s1Laps,
                            'Stg 2': s2Laps,
                            'Stg 3': s3Laps,
                            'Entries': numEntries,
                            'Pole': poleWinnerID,
                            'Pole Spd': poleSpeed,
                            'Lead Chg': leadChanges,
                            'Leaders': numLeaders,
                            'Caut': numCautions,
                            'Caut Laps': cautionLaps
                        });
                        break;
                    case BUSCH_SERIES_ID:
                        buschSchedule.push({
                            'Series ID': seriesID,
                            'Series': seriesName,
                            'Race ID': raceID,
                            'Date': raceDate,
                            'Type': raceType,
                            'Race Name': raceName,
                            'Track': trackName,
                            'Scheduled Distance': schedDist,
                            'Actual Distance': actDist,
                            'Scheduled Laps': schedLaps,
                            'Actual Laps': actLaps,
                            'Stg 1': s1Laps,
                            'Stg 2': s2Laps,
                            'Stg 3': s3Laps,
                            'Entries': numEntries,
                            'Pole': poleWinnerID,
                            'Pole Spd': poleSpeed,
                            'Lead Chg': leadChanges,
                            'Leaders': numLeaders,
                            'Caut': numCautions,
                            'Caut Laps': cautionLaps
                        });
                        break;
                    case TRUCK_SERIES_ID:
                        truckSchedule.push({
                            'Series ID': seriesID,
                            'Series': seriesName,
                            'Race ID': raceID,
                            'Date': raceDate,
                            'Type': raceType,
                            'Race Name': raceName,
                            'Track': trackName,
                            'Scheduled Distance': schedDist,
                            'Actual Distance': actDist,
                            'Scheduled Laps': schedLaps,
                            'Actual Laps': actLaps,
                            'Stg 1': s1Laps,
                            'Stg 2': s2Laps,
                            'Stg 3': s3Laps,
                            'Entries': numEntries,
                            'Pole': poleWinnerID,
                            'Pole Spd': poleSpeed,
                            'Lead Chg': leadChanges,
                            'Leaders': numLeaders,
                            'Caut': numCautions,
                            'Caut Laps': cautionLaps
                        });
                        break;
                }
            }
        }
    } catch (err) {
        console.error("Failed to fetch schedule data: " + err);
    }

    

    // FIXED: Properly parse dates for comparison
    cupSchedule.sort((a, b) => new Date(a.Date) - new Date(b.Date));
    buschSchedule.sort((a, b) => new Date(a.Date) - new Date(b.Date));
    truckSchedule.sort((a, b) => new Date(a.Date) - new Date(b.Date));

    schedule[`${CUP_SERIES_NAME}`] = cupSchedule;
    schedule[`${BUSCH_SERIES_NAME}`] = buschSchedule;
    schedule[`${TRUCK_SERIES_NAME}`] = truckSchedule;

    // Make sure the target directory exists before writing, or fs.writeFileSync will throw an error if the folder is missing
    fs.writeFileSync('./NASCAR/data/schedules.json', JSON.stringify(schedule, null, 2));
}

async function fetchRaceData(season = SEASON){
    // Get schedule
    let rawData = fs.readFileSync('./NASCAR/data/schedules.json', 'utf-8');
    let schedule = JSON.parse(rawData);

    // Results array
    let cupResults = [], buschResults = [], truckResults = [];
    let results = {};

    // Iterate through schedule
    for(let key in schedule) {
        for(let date in schedule[key]) {
            if(new Date(schedule[key][date]['Date']) < TODAY){
                let url = `${RACE_DATA_URL_START}${season}/${schedule[key][date]['Series ID']}/${schedule[key][date]['Race ID']}${RACE_DATA_URL_END}`;
                let res = await fetch(url);
                let raceData = await res.json();
                let driverList = raceData[0].drivers;

                url = `${STAGE_DATA_URL_START}${season}/${schedule[key][date]['Series ID']}/${schedule[key][date]['Race ID']}${STAGE_DATA_URL_END}`;
                res = await fetch(url);
                let stageData = await res.json();
                let stageDataDriverList = stageData.weekend_race[0].results;

                for(let d = 0; d < driverList.length; d++){
                    let driverID = driverList[d].driver_id ? driverList[d].driver_id : "";
                    let driverName = stageDataDriverList.find(x => x['driver_id'] === driverID)['driver_fullname'] ? stageDataDriverList.find(x => x['driver_id'] === driverID)['driver_fullname'] : "";
                    let pointsEarned = stageDataDriverList[d].points_earned ? stageDataDriverList[d].points_earned : "";
                    let startPOS = driverList[d]['start_ps'] ? driverList[d]['start_ps'] : "";
                    let finishPOS = driverList[d]['ps'] ? driverList[d]['ps'] : "";
                    let hiPOS = driverList[d]['best_ps'] ? driverList[d]['best_ps'] : "";
                    let loPOS = driverList[d]['worst_ps'] ? driverList[d]['worst_ps'] : "";
                    let avgPOS = driverList[d]['avg_ps'] ? driverList[d]['avg_ps'] : "";
                    let gfPasses = driverList[d]['passes_gf'] ? driverList[d]['passes_gf'] : "";
                    let gfPassed = driverList[d]['passed_gf'] ? driverList[d]['passed_gf'] : "";
                    let diffGFPass = driverList[d]['passing_diff'] ? driverList[d]['passing_diff'] : "";
                    let qPasses = driverList[d]['quality_passes'] ? driverList[d]['quality_passes'] : "";
                    let closeDiff = driverList[d]['closing_laps_diff'] ? driverList[d]['closing_laps_diff'] : "";
                    let lapsRun = driverList[d]['laps'] ? driverList[d]['laps'] : "";
                    let t15Laps = driverList[d]['top15_laps'] ? driverList[d]['top15_laps'] : "";
                    let leadLaps = driverList[d]['lead_laps'] ? driverList[d]['lead_laps'] : "";
                    let fastLaps = driverList[d]['fast_laps'] ? driverList[d]['fast_laps'] : "";
                    let closePOS = driverList[d]['closing_ps'] ? driverList[d]['closing_ps'] : "";
                    let midPOS = driverList[d]['mid_ps'] ? driverList[d]['mid_ps'] : "";

                    switch(schedule[key][date]['Series ID']){
                        case 1:
                            cupResults.push({
                                'RaceID': schedule[key][date]['Race ID'],
                                'ID': driverID,
                                'Name': driverName,
                                'Pts': pointsEarned,
                                'St': startPOS,
                                'Fn': finishPOS,
                                'Laps': lapsRun,
                                'T15': t15Laps,
                                'Lead': leadLaps,
                                'Fast': fastLaps,
                                'Best': hiPOS,
                                'Worst': loPOS,
                                'Avg': avgPOS,
                                'GF Passes': gfPasses,
                                'GF Passed': gfPassed,
                                'PassDiff': diffGFPass,
                                'Quality': qPasses,
                                'Close Diff': closeDiff,
                                'Close POS': closePOS,
                                'Mid POS': midPOS
                            });
                            break;
                        case 2:
                            buschResults.push({
                                'RaceID': schedule[key][date]['Race ID'],
                                'ID': driverID,
                                'Name': driverName,
                                'Pts': pointsEarned,
                                'St': startPOS,
                                'Fn': finishPOS,
                                'Laps': lapsRun,
                                'T15': t15Laps,
                                'Lead': leadLaps,
                                'Fast': fastLaps,
                                'Best': hiPOS,
                                'Worst': loPOS,
                                'Avg': avgPOS,
                                'GF Passes': gfPasses,
                                'GF Passed': gfPassed,
                                'PassDiff': diffGFPass,
                                'Quality': qPasses,
                                'Close Diff': closeDiff,
                                'Close POS': closePOS,
                                'Mid POS': midPOS
                            });
                            break;
                        case 3:
                            truckResults.push({
                                'RaceID': schedule[key][date]['Race ID'],
                                'ID': driverID,
                                'Name': driverName,
                                'Pts': pointsEarned,
                                'St': startPOS,
                                'Fn': finishPOS,
                                'Laps': lapsRun,
                                'T15': t15Laps,
                                'Lead': leadLaps,
                                'Fast': fastLaps,
                                'Best': hiPOS,
                                'Worst': loPOS,
                                'Avg': avgPOS,
                                'GF Passes': gfPasses,
                                'GF Passed': gfPassed,
                                'PassDiff': diffGFPass,
                                'Quality': qPasses,
                                'Close Diff': closeDiff,
                                'Close POS': closePOS,
                                'Mid POS': midPOS
                            });
                            break;
                    }
                }
            }
        }
    }

    results[`${CUP_SERIES_NAME}`] = cupResults;
    results[`${BUSCH_SERIES_NAME}`] = buschResults;
    results[`${TRUCK_SERIES_NAME}`] = truckResults;

    // Make sure the target directory exists before writing, or fs.writeFileSync will throw an error if the folder is missing
    fs.writeFileSync('./NASCAR/data/raceData.json', JSON.stringify(results, null, 2));
}

function convertSeriesAbbr(seriesID) {
    switch(seriesID){
        case CUP_SERIES_ID: return CUP_SERIES_ABBR;
        case BUSCH_SERIES_ID: return BUSCH_SERIES_ABBR;
        case TRUCK_SERIES_ID: return TRUCK_SERIES_ABBR;
        default: return "INVALID_SERIES_ID";
    }
}

function convertSeriesName(seriesID) {
    switch(seriesID){
        case CUP_SERIES_ID: return CUP_SERIES_NAME;
        case BUSCH_SERIES_ID: return BUSCH_SERIES_NAME;
        case TRUCK_SERIES_ID: return TRUCK_SERIES_NAME;
        default: return "INVALID_SERIES_ID";
    }
}

function convertRaceType(raceTypeID) {
    switch(raceTypeID) {
        case "1": return "Pts";
        case "2": return "Exb";
        default: return "INVALID_RACE_TYPE";
    }
}

function buildResults() {
    try {
        // Read the file synchronously
        let rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf8');
        const raceData = JSON.parse(rawData);

        rawData = fs.readFileSync('./NASCAR/data/schedules.json', 'utf-8');
        const schedules = JSON.parse(rawData);

        const resultsBySeries = {};

        // Iterate through each series (e.g., "Cup Series")
        for (const [seriesName, entries] of Object.entries(raceData)) {
            const driverMap = {};
            const seriesSchedule = schedules[seriesName] || [];
            
            // Pre-calculate all race keys for completed races
            const allRaceKeys = seriesSchedule.map(raceItem => {
                const raceId = raceItem['Race ID'];
                const trackInitials = raceItem['Track'].split(' ').map(c => c.charAt(0).toUpperCase()).join('');
                return { raceId, key: `${trackInitials}-${raceId}` };
            });

            // Initialize every driver found in entries and ensure all race keys exist
            entries.forEach(entry => {
                const driverName = entry.Name;
                if (!driverMap[driverName]) {
                    driverMap[driverName] = { Name: driverName };
                    // Default all race keys to "" so missing races are included
                    allRaceKeys.forEach(({ key }) => {
                        driverMap[driverName][key] = "";
                    });
                }
            });

            // Populate actual finish positions for races the driver participated in
            entries.forEach(entry => {
                const raceId = entry.RaceID;
                const driverName = entry.Name;
                const finishPosition = entry.Fn;

                const raceInfo = seriesSchedule.find(x => x['Race ID'] === raceId);
                if (raceInfo) {
                    const trackInitials = raceInfo['Track'].split(' ').map(c => c.charAt(0).toUpperCase()).join('');
                    const key = `${trackInitials}-${raceId}`;

                    if (driverMap[driverName]) {
                        driverMap[driverName][key] = finishPosition;
                    }
                }
            });

            // Convert the lookup object into an array of driver objects for this series
            resultsBySeries[seriesName] = Object.values(driverMap);
        }

        // Write the resulting JSON to the output file synchronously
        fs.writeFileSync('./NASCAR/data/results.json', JSON.stringify(resultsBySeries, null, 2), 'utf8');

    } catch (error) {
        console.error('Error processing race data:', error);
    }
}

function getLapsByRaceID(seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/schedules.json', 'utf-8');
    const schedules = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesSchedule = schedules[seriesName] || [];

    const raceInfo = seriesSchedule.find(race => race['Race ID'] === raceID);

    if (raceInfo) {
        return raceInfo['Actual Laps'];
    } else {
        return 0.0000;
    }
}

function gainPositionPercentage(driverID, seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf-8');
    const raceData = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesResults = raceData[seriesName] || [];

    const driverResult = seriesResults.find(entry => entry.RaceID === raceID && entry.ID === driverID);

    if (driverResult) {
        const startPosition = parseInt(driverResult.St);
        const finishPosition = parseInt(driverResult.Fn);
        const entries = parseInt(getEntries(seriesID, raceID));

        return val = ratioPercentage(startPosition, finishPosition, entries);
    } else {
        return 0.0000;
    }
}

function getEntries(seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/schedules.json', 'utf-8');
    const schedules = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesSchedule = schedules[seriesName] || [];

    const raceInfo = seriesSchedule.find(race => race['Race ID'] === raceID);

    if (raceInfo) {
        return raceInfo['Entries'];
    } else {
        return 0.0000;
    }
}

function qualityPassesPercentage(driverID, seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf-8');
    const raceData = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesResults = raceData[seriesName] || [];

    const driverResult = seriesResults.find(entry => entry.RaceID === raceID && entry.ID === driverID);

    if (driverResult) {
        const qualityPasses = driverResult['Quality'] ? parseInt(driverResult['Quality']) : 0;
        const greenFlagPasses = driverResult['GF Passes'] ? parseInt(driverResult['GF Passes']) : 0;

        if (greenFlagPasses === 0) {
            return 0.0000; // Avoid division by zero
        } else {
            const percentage = (qualityPasses / greenFlagPasses);
            return percentage;
        }
    } else {
        return 0.0000;
    }
}

function greenFlagPassesPercentage(driverID, seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf-8');
    const raceData = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesResults = raceData[seriesName] || [];

    const driverResult = seriesResults.find(entry => entry.RaceID === raceID && entry.ID === driverID);

    if (driverResult) {
        const greenFlagPasses = driverResult['GF Passes'] ? parseInt(driverResult['GF Passes']) : 0;
        const averagePosition = driverResult['Avg'] ? parseFloat(driverResult['Avg']) : 0;
        const raceLaps = getLapsByRaceID(seriesID, raceID);

        if(raceLaps === 0 || averagePosition === 1) {
            return 0; // Avoid division by zero
        } else {
            const percentage = (greenFlagPasses / ((averagePosition - 1) * raceLaps));
            return percentage;
        }
    } else {
        return 0.0000;
    }
}

function greenFlagPassedPercentage(driverID, seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf-8');
    const raceData = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesResults = raceData[seriesName] || [];

    const driverResult = seriesResults.find(entry => entry.RaceID === raceID && entry.ID === driverID);

    if (driverResult) {
        const greenFlagPassed = driverResult['GF Passed'] ? parseInt(driverResult['GF Passed']) : 0;
        const averagePosition = driverResult['Avg'] ? parseFloat(driverResult['Avg']) : 0;
        const raceLaps = getLapsByRaceID(seriesID, raceID);
        const entries = parseInt(getEntries(seriesID, raceID));

        if(raceLaps === 0 || entries - averagePosition === 0) {
            return 0; // Avoid division by zero
        } else {
            const percentage = 1 - (greenFlagPassed / ((entries - averagePosition) * raceLaps));
            return percentage;
        }
    } else {
        return 0.0000;
    }
}

function calculatePassScore(driverID, seriesID, raceID) {
    const gainPercentage = parseFloat(gainPositionPercentage(driverID, seriesID, raceID));
    const qualityPercentage = parseFloat(qualityPassesPercentage(driverID, seriesID, raceID));
    const greenFlagPassesPercentageValue = parseFloat(greenFlagPassesPercentage(driverID, seriesID, raceID));
    const greenFlagPassedPercentageValue = parseFloat(greenFlagPassedPercentage(driverID, seriesID, raceID));

    if (isNaN(gainPercentage) || isNaN(qualityPercentage) || isNaN(greenFlagPassesPercentageValue) || isNaN(greenFlagPassedPercentageValue)) {
        return NOT_FOUND_ERROR;
    } else {
        const passScore = (gainPercentage + qualityPercentage + greenFlagPassesPercentageValue + greenFlagPassedPercentageValue) / 4;
        return passScore.toFixed(4);
    }
}

function calculateLapScore(driverID, seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf-8');
    const raceData = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesResults = raceData[seriesName] || [];

    const driverResult = seriesResults.find(entry => entry.RaceID === raceID && entry.ID === driverID);

    const raceLaps = getLapsByRaceID(seriesID, raceID);

    if (driverResult) {
        const lapsRun = WEIGHT_LAPS_RUN * (driverResult['Laps'] ? parseInt(driverResult['Laps']) : 0);
        const top15Laps = WEIGHT_TOP_15_LAPS * (driverResult['T15'] ? parseInt(driverResult['T15']) : 0);
        const leadLaps = WEIGHT_LEAD_LAPS * (driverResult['Lead'] ? parseInt(driverResult['Lead']) : 0);
        const fastLaps = WEIGHT_FAST_LAPS * (driverResult['Fast'] ? parseInt(driverResult['Fast']) : 0);
        const sumWeights = WEIGHT_LAPS_RUN + WEIGHT_TOP_15_LAPS + WEIGHT_LEAD_LAPS + WEIGHT_FAST_LAPS; // Sum of weights for normalization

        if(raceLaps === 0) {
            return 0.0000; // Avoid division by zero
        } else {
            const lapScore = (lapsRun + top15Laps + leadLaps + fastLaps) / (raceLaps * sumWeights);
            return lapScore.toFixed(4);
        }
    }
    else {
        return NOT_FOUND_ERROR;
    }
}

function calculateFinishScore(driverID, seriesID, raceID) {
    const rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf-8');
    const raceData = JSON.parse(rawData);

    const seriesName = convertSeriesName(seriesID);
    const seriesResults = raceData[seriesName] || [];

    const driverResult = seriesResults.find(entry => entry.RaceID === raceID && entry.ID === driverID);
    const entries = parseInt(getEntries(seriesID, raceID));

    if (driverResult) {
        const finishPosition = parseInt(driverResult['Fn']);
        const closePosition = parseInt(driverResult['Close POS']);
        const midPosition = parseInt(driverResult['Mid POS']);
        const startPosition = parseInt(driverResult['St']);

        // Calculate finish score based on driver's position in the race
        const finishPositionScore = ratioPercentage(closePosition, finishPosition, entries); // Score based on final position
        const closePositionScore = ratioPercentage(midPosition, closePosition, entries); // Score based on mid-race position
        const midPositionScore = ratioPercentage(startPosition, midPosition, entries); // Score based on end-of-race position
        const qualifyingScore = 1 - ((startPosition - 1) / (entries - 1)); // Score based on starting position

        // Average the scores to get a final finish score
        const finishScore = (finishPositionScore + closePositionScore + midPositionScore + qualifyingScore) / 4;
        return finishScore.toFixed(4);
    } else {
        return NOT_FOUND_ERROR;
    }
}

function ratioPercentage(start, finish, total) {
    const openVal = 0.5;
    let sign = 0;
    let percentage = 0.0;

    if(finish === 1) return 1.0;

    if(start === finish) {
        return openVal;
    }

    if(finish < start) { sign = 1; }
    else { sign = -1; }

    if(sign === 1) {
        percentage = (Math.abs(start - finish) / (start - 1)) / 2;
    } else {
        percentage = (Math.abs(start - finish) / (total - start)) / 2;
    }

    return openVal + (sign * percentage);
}

function calculateDriverScoreType(driverID, seriesID, scoreType) {
    // Implementation for calculating driver pass score
    let rawData = fs.readFileSync('./NASCAR/data/schedules.json', 'utf-8');
    const schedules = JSON.parse(rawData);
    
    const seriesName = convertSeriesName(seriesID);
    const seriesSchedule = schedules[seriesName] || [];

    let scoreSum = 0.0;
    let raceCount = 0;

    if(seriesSchedule){
        for(const race of seriesSchedule) {
            let raceScore = 0.0;

            switch(scoreType) {
                case "pass": raceScore = parseFloat(calculatePassScore(driverID, seriesID, parseInt(race['Race ID']))); break;
                case "laps": raceScore = parseFloat(calculateLapScore(driverID, seriesID, parseInt(race['Race ID']))); break;
                case "finish": raceScore = parseFloat(calculateFinishScore(driverID, seriesID, parseInt(race['Race ID']))); break;
            }

            if(!(raceScore === NOT_FOUND_ERROR) && !isNaN(raceScore)){
                scoreSum += raceScore;
                raceCount++;
            }
        }
    } else {
        console.log(`Error in grabbing series schedule: ${seriesName}`);
        return 0.0000;
    }

    const finalScore = raceCount > 0 ? scoreSum / raceCount : 0;

    return finalScore;
}

function buildPowerRankings(){
    const rawData = fs.readFileSync('./NASCAR/data/raceData.json', 'utf-8');
    const raceData = JSON.parse(rawData);

    let driverList = [];
    let rankings = [];
    let maxPassScoreCup = 0.0;
    let maxLapScoreCup = 0.0;
    let maxFinishScoreCup = 0.0;
    let maxPassScoreBusch = 0.0;
    let maxLapScoreBusch = 0.0;
    let maxFinishScoreBusch = 0.0;
    let maxPassScoreTruck = 0.0;
    let maxLapScoreTruck = 0.0;
    let maxFinishScoreTruck = 0.0;

    let temp = 0.0;

    let seriesData = raceData[CUP_SERIES_NAME];
    for(const race of seriesData){
        if(driverList.findIndex(x => x['ID'] === race['ID']) === -1) {
            driverList.push({"ID": race['ID'], "Name": race['Name']});
            temp = calculateDriverScoreType(parseInt(race['ID']), CUP_SERIES_ID, "pass");
            maxPassScoreCup = temp > maxPassScoreCup ? temp : maxPassScoreCup;
            temp = calculateDriverScoreType(parseInt(race['ID']), CUP_SERIES_ID, "laps");
            maxLapScoreCup = temp > maxLapScoreCup ? temp : maxLapScoreCup;
            temp = calculateDriverScoreType(parseInt(race['ID']), CUP_SERIES_ID, "finish");
            maxFinishScoreCup = temp > maxFinishScoreCup ? temp : maxFinishScoreCup;
        }
    }

    seriesData = raceData[BUSCH_SERIES_NAME];
    for(const race of seriesData){
        if(driverList.findIndex(x => x['ID'] === race['ID']) === -1) {
            driverList.push({"ID": race['ID'], "Name": race['Name']});
            temp = calculateDriverScoreType(parseInt(race['ID']), BUSCH_SERIES_ID, "pass");
            maxPassScoreBusch = temp > maxPassScoreBusch ? temp : maxPassScoreBusch;
            temp = calculateDriverScoreType(parseInt(race['ID']), BUSCH_SERIES_ID, "laps");
            maxLapScoreBusch = temp > maxLapScoreBusch ? temp : maxLapScoreBusch;
            temp = calculateDriverScoreType(parseInt(race['ID']), BUSCH_SERIES_ID, "finish");
            maxFinishScoreBusch = temp > maxFinishScoreBusch ? temp : maxFinishScoreBusch;
        }
    }

    seriesData = raceData[TRUCK_SERIES_NAME];
    for(const race of seriesData){
        if(driverList.findIndex(x => x['ID'] === race['ID']) === -1) {
            driverList.push({"ID": race['ID'], "Name": race['Name']});
            temp = calculateDriverScoreType(parseInt(race['ID']), TRUCK_SERIES_ID, "pass");
            maxPassScoreTruck = temp > maxPassScoreTruck ? temp : maxPassScoreTruck;
            temp = calculateDriverScoreType(parseInt(race['ID']), TRUCK_SERIES_ID, "laps");
            maxLapScoreTruck = temp > maxLapScoreTruck ? temp : maxLapScoreTruck;
            temp = calculateDriverScoreType(parseInt(race['ID']), TRUCK_SERIES_ID, "finish");
            maxFinishScoreTruck = temp > maxFinishScoreTruck ? temp : maxFinishScoreTruck;
        }
    }
 
    for(const driver of driverList){
        const pC = calculateDriverScoreType(parseInt(driver['ID']), CUP_SERIES_ID, "pass") / maxPassScoreCup;
        const lC = calculateDriverScoreType(parseInt(driver['ID']), CUP_SERIES_ID, "laps") / maxLapScoreCup;
        const fC = calculateDriverScoreType(parseInt(driver['ID']), CUP_SERIES_ID, "finish") / maxFinishScoreCup;
        const cupRating = (pC + lC + fC) / 3;
        const pB = calculateDriverScoreType(parseInt(driver['ID']), BUSCH_SERIES_ID, "pass") / maxPassScoreBusch;
        const lB = calculateDriverScoreType(parseInt(driver['ID']), BUSCH_SERIES_ID, "laps") / maxLapScoreBusch;
        const fB = calculateDriverScoreType(parseInt(driver['ID']), BUSCH_SERIES_ID, "finish") / maxFinishScoreBusch;
        const buschRating = (pB + lB + fB) / 3;
        const pT = calculateDriverScoreType(parseInt(driver['ID']), TRUCK_SERIES_ID, "pass") / maxPassScoreTruck;
        const lT = calculateDriverScoreType(parseInt(driver['ID']), TRUCK_SERIES_ID, "laps") / maxLapScoreTruck;
        const fT = calculateDriverScoreType(parseInt(driver['ID']), TRUCK_SERIES_ID, "finish") / maxFinishScoreTruck;
        const truckRating = (pT + lT + fT) / 3;
        const driverRating = (cupRating * WEIGHT_CUP) + (buschRating * WEIGHT_BUSCH) + (truckRating * WEIGHT_TRUCK);

        rankings.push({
            "ID": driver['ID'],
            "Name": driver['Name'],
            "Rating": driverRating.toFixed(4),
            "CupRating": cupRating.toFixed(4),
            "CupPass": pC.toFixed(4),
            "CupLaps": lC.toFixed(4),
            "CupFinish": fC.toFixed(4),
            "BuschRating": buschRating.toFixed(4),
            "BuschPass": pB.toFixed(4),
            "BuschLaps": lB.toFixed(4),
            "BuschFinish": fB.toFixed(4),
            "TruckRating": truckRating.toFixed(4),
            "TruckPass": pT.toFixed(4),
            "TruckLaps": lT.toFixed(4),
            "TruckFinish": fT.toFixed(4)
        });
    }

    rankings.sort((a, b) => a['Rating'] - b['Rating']);

    fs.writeFileSync('./NASCAR/data/powerRankings.json', JSON.stringify(rankings, null, 2));
}