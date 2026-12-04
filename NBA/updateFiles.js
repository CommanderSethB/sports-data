// Global constants
const SEASON = 2027;
const fs = require("fs");

// URLs
const TEAM_LIST_URL = "https://sports.core.api.espn.com/v3/sports/basketball/nba/teams";
const PLAYER_LIST_URL = "https://sports.core.api.espn.com/v3/sports/basketball/nba/athletes?limit=10000";
const SCHEDULE_URL_START = "https://sports.core.api.espn.com/v3/sports/basketball/nba/seasons/";
const SCHEDULE_URL_END = "/calendar";
const GAME_URL = "https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=";

// Run the main function
main();

// Main function to update files
async function main() {
  try {
    console.log("NBA: Updating team list...");
    await updateTeams();
    console.log("NBA: Updating player list...");
    await updatePlayers();
    console.log("NBA: Updating game list...");
    await updateGameList();

    console.log("NBA: All files updated successfully.");
  } catch (error) {
    console.error("NBA: Error occured while updating files:", error);
  }
}

// Function to update team list
async function updateTeams() {
    // Create team list container
    let teamList = [];

    // Fetch team list from ESPN API
    try {
        const response = await fetch(TEAM_LIST_URL);
        const data = await response.json();
        let teams = data.items;

        for(const team of teams) {
            // Get team details
            let teamID = team.id;
            let teamName = team.displayName;
            let teamAbbreviation = team.abbreviation;
            let teamColor = `#${team.color}`;

            // Push team to teamList
            teamList.push({
                "ID": teamID,
                "Abbreviation": teamAbbreviation,
                "Name": teamName,
                "Color": teamColor
            });
        }

        // Sort teamList then write to file
        teamList.sort((a, b) => a.ID - b.ID);
        fs.writeFileSync('./NBA/data/teamList.json', JSON.stringify(teamList, null, 2));
    } catch (error) {
        console.error("NBA: Error occured while updating team list:", error);
    }
}

// Function to update player list
async function updatePlayers() {
    // Create player list container
    let playerList = [];

    // Fetch team list from ESPN API
    try {
        const response = await fetch(PLAYER_LIST_URL);
        const data = await response.json();
        let players = data.items;

        for(const player of players) {
            // Check if player is active, if not then skip to next player
            if(player.active !== true) {
                continue;
            }

            // Get player details
            let playerID = player.id;
            let playerName = player.displayName;
            let playerJerseyNumber = player.jersey ? player.jersey : "-";
            let playerAge = player.age ? player.age : "-";
            let playerHeight = player.displayHeight ? player.displayHeight : "-";
            let playerWeight = player.displayWeight ? player.displayWeight : "-";
            const birthParts = [
                player.birthPlace?.city,
                player.birthPlace?.state,
                player.birthPlace?.country
            ].filter(Boolean);

            const playerBirthPlace = birthParts.length > 0 ? birthParts.join(", ") : "-";

            // Push player to playerList
            playerList.push({
                "ID": playerID,
                "Name": playerName,
                "Number": playerJerseyNumber,
                "Age": playerAge,
                "Height": playerHeight,
                "Weight": playerWeight,
                "BirthPlace": playerBirthPlace
            });
        }

        // Sort playerList then write to file
        playerList.sort((a, b) => a.ID - b.ID);
        fs.writeFileSync('./NBA/data/playerList.json', JSON.stringify(playerList, null, 2));
    } catch (error) {
        console.error("NBA: Error occured while updating player list:", error);
    }
}

// Update game list
async function updateGameList() {
    let onDates = [];
    let gameList = [];

    try {
        // Fetch onDates from ESPN API
        const response = await fetch(SCHEDULE_URL_START + SEASON + SCHEDULE_URL_END);
        const data = await response.json();
        for(const date of data.eventDate.dates) { onDates.push(date.slice(0, 10).replace(/-/g, "")); }

        // Fetch game list from ESPN API
        for(const date of onDates) {
            const gameResponse = await fetch(GAME_URL + date);
            const gameDate = await gameResponse.json();
            const events = gameDate.events;

            for(const game of events) {
                // Ignore preseason and postseason games
                if(game.season.type !== 2) {
                    continue;
                }

                // Get game details
                let gameID = game.competitions[0].id;
                let gameDate = game.date;
                let venueID = game.competitions[0].venue?.id ? game.competitions[0].venue.id : "TBD";
                let venueName = game.competitions[0].venue?.fullName ? game.competitions[0].venue.fullName : "TBD";
                let attendance = game.competitions[0].attendance;
                let winnerTeam = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors.find(c => c.winner).team.displayName : "-";
                let winnerID = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors.find(c => c.winner).team.id : "-";

                let homeTeam = game.competitions[0].competitors[0].team.displayName;
                let homeTeamID = game.competitions[0].competitors[0].team.id;
                let homeTeamScore = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].score : "-";
                let homeTeamRebounds = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[0].displayValue : "-";
                let homeTeamAssists = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[2].displayValue : "-";
                let homeTeamFieldGoalsMade = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[4].displayValue : "-";
                let homeTeamFieldGoalsAttempted = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[3].displayValue : "-";
                let homeTeamFieldGoalPct = game.competitions[0].status.type.name == "STATUS_FINAL" ? `${game.competitions[0].competitors[0].statistics[5].displayValue}%` : "-";
                let homeTeamFreeThrowsMade = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[8].displayValue : "-";
                let homeTeamFreeThrowsAttempted = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[7].displayValue : "-";                
                let homeTeamFreeThrowPct = game.competitions[0].status.type.name == "STATUS_FINAL" ? `${game.competitions[0].competitors[0].statistics[6].displayValue}%` : "-";
                let homeTeamThreesMade = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[12].displayValue : "-";
                let homeTeamThreesAttempted = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[0].statistics[11].displayValue : "-";                
                let homeTeamThreePct = game.competitions[0].status.type.name == "STATUS_FINAL" ? `${game.competitions[0].competitors[0].statistics[10].displayValue}%` : "-";

                let awayTeam = game.competitions[0].competitors[1].team.displayName;
                let awayTeamID = game.competitions[0].competitors[1].team.id;
                let awayTeamScore = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].score : "-";
                let awayTeamRebounds = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[0].displayValue : "-";
                let awayTeamAssists = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[2].displayValue : "-";
                let awayTeamFieldGoalsMade = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[4].displayValue : "-";
                let awayTeamFieldGoalsAttempted = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[3].displayValue : "-";
                let awayTeamFieldGoalPct = game.competitions[0].status.type.name == "STATUS_FINAL" ? `${game.competitions[0].competitors[1].statistics[5].displayValue}%` : "-";
                let awayTeamFreeThrowsMade = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[8].displayValue : "-";
                let awayTeamFreeThrowsAttempted = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[7].displayValue : "-";                
                let awayTeamFreeThrowPct = game.competitions[0].status.type.name == "STATUS_FINAL" ? `${game.competitions[0].competitors[1].statistics[6].displayValue}%` : "-";
                let awayTeamThreesMade = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[12].displayValue : "-";
                let awayTeamThreesAttempted = game.competitions[0].status.type.name == "STATUS_FINAL" ? game.competitions[0].competitors[1].statistics[11].displayValue : "-";                
                let awayTeamThreePct = game.competitions[0].status.type.name == "STATUS_FINAL" ? `${game.competitions[0].competitors[1].statistics[10].displayValue}%` : "-";

                // Push game to gameList
                gameList.push({
                    "ID": gameID,
                    "Date": gameDate,
                    "Venue ID": venueID,
                    "Venue Name": venueName,
                    "Attendance": attendance,
                    "WinnerTeam": winnerTeam,
                    "WinnerID": winnerID,
                    "Home Name": homeTeam,
                    "Home ID": homeTeamID,
                    "Home Score": homeTeamScore,
                    "Home REB": homeTeamRebounds,
                    "Home AST": homeTeamAssists,
                    "Home FGM": homeTeamFieldGoalsMade,
                    "Home FGA": homeTeamFieldGoalsAttempted,
                    "Home FG%": homeTeamFieldGoalPct,
                    "Home FTM": homeTeamFreeThrowsMade,
                    "Home FTA": homeTeamFreeThrowsAttempted,
                    "Home FT%": homeTeamFreeThrowPct,
                    "Home 3PtM": homeTeamThreesMade,
                    "Home 3PtA": homeTeamThreesAttempted,
                    "Home 3Pt%": homeTeamThreePct,
                    "Away Name": awayTeam,
                    "Away ID": awayTeamID,
                    "Away Score": awayTeamScore,
                    "Away REB": awayTeamRebounds,
                    "Away AST": awayTeamAssists,
                    "Away FGM": awayTeamFieldGoalsMade,
                    "Away FGA": awayTeamFieldGoalsAttempted,
                    "Away FG%": awayTeamFieldGoalPct,
                    "Away FTM": awayTeamFreeThrowsMade,
                    "Away FTA": awayTeamFreeThrowsAttempted,
                    "Away FT%": awayTeamFreeThrowPct,
                    "Away 3PtM": awayTeamThreesMade,
                    "Away 3PtA": awayTeamThreesAttempted,
                    "Away 3Pt%": awayTeamThreePct    
                });
            }         
        }
    } catch (error) {
        console.error("NBA: Error occured while updating game list:", error);
    }

    // Write live scoring data to file
    fs.writeFileSync('./NBA/data/liveScoring.json', JSON.stringify(gameList, null, 2));
}