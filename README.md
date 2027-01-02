# VITVerse · Public campuses

## Campus controls

- Menu → Sky sets local time and weather. Automatic showers last 105 seconds every ten minutes. Walk outside to open an umbrella. Under a covered walkway the umbrella closes.
- Visit Hostel pond or Residence pond from the map at night to see the fireflies. Use X or the nearby Sit button on a pond bench, an AB1 forecourt bench or either flight of AB2 steps. Use X or Emotes → Sit for grass.
- Menu → Campus sounds adjusts birds, breeze, rain and footfalls without changing stage music or nearby voice. Audio starts after a keypress or tap.
- Background students follow campus paths and the jogging track. They are local scenery, never public room participants.

- Press B or open Menu → Ride outdoors to choose a bicycle or scooter. Use movement controls to steer and Shift or full joystick tilt to speed up. Press B again to dismount.
- Menu → Sky follows a 20-minute day using the device clock. Fixed sunrise, day, sunset and night previews affect your own view.
- Press G or open Emotes for Garba, Giddha, Kuthu and Namaste. Stand close to another player and both choose High five or Fist bump to pair up. Moving cancels the gesture.
- Voice participants see a pulsing mint microphone by the names of audible players. The local audio meter runs in the browser without sending an extra activity message. Muting a player also hides their indicator.

The Railway homepage serves the game and multiplayer from one Node process. Keep one replica so everyone sees the same rooms.

Push tested changes to main for the Railway Docker build. The existing Sites URL redirects Reddit visitors to Railway.

## Dedicated public server

Use the full project with Node.js 24. Run `npm ci`, `npm run build` and `npm start`. Open http://localhost:4190 on your computer. The same process serves the game and handles WebSocket connections at `/campus`. The health check is `/healthz`.

For a public deployment, use the included Dockerfile on a continuous web service. Use one replica with sleep disabled. Forward the public HTTPS domain to the injected PORT or 4190 and pass the original Host header and WebSocket upgrades. Share one HTTPS domain with everyone. On Railway, deploy the project root, open the service settings and use Networking → Generate Domain. Check the plan and spending controls before enabling hosting.

Players join the first available public campus. Each room allows 30 players. The server manages membership, chat relay, music, board games, and football. When the first player leaves, everyone else stays connected. Rooms and scores live in memory until the room empties or the process restarts. A restart disconnects players. Voice uses opt-in PeerJS calls and depends on network connectivity. Direct calls may expose network addresses. Players can mute audio or hide chat. There are no verified identities or persistent bans.

With an interactive server terminal, enter `kick 1 3` to disconnect seat 3 on campus 1. Seats start at zero. Public players cannot issue this command. Hosted services without an interactive terminal need a separate moderator interface for live removals.

Run `npm test`, `npm run test:public` and `npm run test:public-browser` for game checks, server capacity and the three-tab disconnection test. The browser test requires Chrome.

## AB2 board games

Use **Games** for live table seats and spectators. Search the map for chess or Ludo, or use **Go to tables** to visit the deck beside the stage. Chess auto-starts with two seats. Select a piece and a highlighted destination. Promotion allows a choice of piece. For Ludo the first seated player starts with two to four players. Leaving a match frees the seat and resets that board. Solo mode includes computer opponents.

**Daily checkmate** rotates through 72 original mate-in-one positions at midnight in India. Hints identify the moving piece. The solved count stays on this browser, with one completion counted each day. Run `npm run test:chess` for the phone puzzle and three-tab match tests.

## Campus life

Press **M** to search the map and **H** for controls. Tap the online count for the player list and invite link. Open **Campus life** or press **L**. Right-click the scene to turn with the mouse. Right-click again or press Escape to release it. The green dot shows connected public sessions across all campuses on the dedicated server. The peer-hosted fallback counts its own campus. NPCs and solo players do not count.

- **My room** saves bedding, furniture, lighting and posters on this browser. Visits are closed by default. Allow visits to list the room for everyone in your current campus. Closing visits returns guests to their original location. Chat remains campus-wide.
- **Hide & seek** starts at AB2 with two or more volunteers. Any queued player can start. Seekers rotate across rounds. Hide for 30 seconds, then stay outdoors on foot for 150 seconds. The seeker tags automatically within 2.65 metres. Tagged players and spectators can watch the seeker.
- **Group moves** offers two shared dances and two poses. Join during a 45-second performance. Move to leave. For a handshake, high five or fist bump, choose matching emotes near another player.
- **Hostel Cup** scores goals, timed laps and dance challenges. Points reset on Mondays at midnight in India and on server restart. Solo practice is separate. The public server shares block scores across its campuses. The peer-hosted fallback runs a local competition.
- **Festivals** run for five minutes on the cricket ground. Walk to the three stall markers for stamps and join the performers.

Run `npm run test:life` for a three-tab browser check of the new activities and camera control.

## The walk from the hostels

Choose **Hostel walk** on the map to look along the planted road toward AB2. At **AB2 east entrance**, climb either flight and press **E** to enter. Leaving returns you to that landing. **G2 hostel** takes you to the existing entrance between the new wings. At **Hostel checkpoint**, walk between the metal cabinets to rotate the arms. The readers are animated scenery and never use a camera or collect face data.

These views use five player-supplied campus photos as references. Heights, distances and obscured sections are approximate. The photos are kept out of the game download.

## Track-facing boys’ hostel

Choose **Boys’ hostels** on the map and walk forward through the arcade. Walk toward the double doors across the courtyard. The lift at the far end leads to four bedrooms on Floor 1. The exterior follows [DCOOP Architects’ walkthrough](https://www.youtube.com/watch?v=Hj1UWNY9LMc) at 0:28, 0:47, 0:57 and 3:32. Block 5 is the game's existing designation. Dimensions, floor count and the interior transition are approximate.

Uploading only **dist** to static hosting enables the older browser-hosted mode. Use the full server project for dedicated matchmaking.

## Block 1 to AB2

Select **Block 1** on the map. Cross the road and turn right beside the **Jogging track**. The red shed starts at the junction beyond the track. Follow it past the **Football ground** and turn left along the far edge of the pitch. Cross the straight road and turn left onto the open path to the AB2 steps. Press **E** on the landing to enter.

The annotated satellite view guides the covered paths near the bridge, the girls’ hostels and behind AB2. The pond east of G2 and the narrow waterway opposite the Chancellor’s residence have approximate outlines. Both are visual features and remain walkable. The newer photos take precedence for AB2 and the oval track.

The latest field photo establishes the orientation of AB2. Its long elevation faces the football ground, with the stepped entrance on the right. The road, pitch and walkways use compressed distances. The rear footprint, window spacing, side stair connection and setback are approximate. The dance platform sits to the left as seen from the pitch.

## Mayuri Mess

Choose **Map → Mayuri mess** and walk straight to the double doors beside the staircase. Press **E** when the entrance prompt appears. The stairs outside lead to the open upper walkway. Inside the hall, use **Menu → Rooms** to jump to the four seating areas or the central aisle. Return to the doors and press **E** to leave.

Photos 1–3 from Block 1 show the two raised bands of windows on the field side. The [hostel panorama](https://vitsta360.techynar.com/explore?scene=13-hostel) identifies the arcade entrance beside the stairs. The [sports ground panorama](https://vitsta360.techynar.com/explore?scene=12-ground) shows the lower wall and projecting shades. The [dining tour](https://www.youtube.com/watch?v=zAaAcOgrGe4&t=12s) shows the notice, ceiling, columns, seating and serving line.

The overall depth, nine roof bays per bank and spacing of the tables are estimates. The game retains its compressed campus distances. The common table, two arcade tables and two aisle tables preserve the existing game shortcuts. The labelled night canteen nearby is a separate building.

## Girls’ Block 1

Choose **Map → Girls’ hostels** and walk straight through the open black gate. Walk straight into the lobby. Continue to the lift or climb the rear stairs for Floor 1. Use **Menu → Rooms** or the open doorways to visit the single room, Indoor Games, the library and the triple room.

The road view follows photo 6 by Kaushal Gangwar and Pranjali Tripathi’s [Block 1 tour](https://www.youtube.com/watch?v=jmyGj1rhRFg&t=26s). The tour shows the finished top storey, [entrance](https://www.youtube.com/watch?v=jmyGj1rhRFg&t=55s), [lobby](https://www.youtube.com/watch?v=jmyGj1rhRFg&t=201s), [Indoor Games](https://www.youtube.com/watch?v=jmyGj1rhRFg&t=435s) and [bedrooms](https://www.youtube.com/watch?v=jmyGj1rhRFg&t=556s).

The model retains the game's campus location and combines the rooms on one playable level. The left wing follows the visible window spacing on the right. The back, dimensions and room positions are approximate. The lift doors and table tennis table are scenery. The playable board games are still under the red shed.

## Exploring AB2

Walk up the AB2 steps, then press **E** at the entrance. Inside, open **Menu → Rooms**. Lecture hall 2 has the flat classroom layout. Lecture hall 4 opens at the foot of the tiered aisle. You can also walk through the open corners on the field side of the building.

The field elevation uses the supplied photos by Shiva M Singh and the [campus tour](https://youtu.be/1SLgt28flKg?t=65). The [classroom](https://youtu.be/PKh6MeJCgI0?t=320) and [tiered seating](https://youtu.be/PKh6MeJCgI0?t=340) informed the two teaching rooms. Room locations follow the existing game layout. Dimensions and the connections between wings are approximate.

## Phase 9 controls

The loading screen follows the campus asset downloads and closes after rendering. If a texture is slow, you can start playing after nine seconds while it finishes. Use **Menu** for the outdoor stage, avatar customization and controls. Walk to a door to enter a building. Choose **Map → Football ground** to reach midfield. Aim with the camera and press **E** or tap **Kick ball**. Each public room shares one ball and score. Press Escape or tap outside to dismiss it. Chat stays at the top left. Tap Chat to expand it on mobile. On the AB2 stage, tap Music & dances to show the song and emote controls. Use Hide controls to see the full stage.



## Playing

Choose a nickname and press **Join public campus**. Everyone on the same site can join without a link. **Explore solo** runs locally with no room connection.

In the legacy peer-hosted mode each campus holds 30 players, including the host. Players start in campus 1 and move to the next public campus when it fills. The first browser in a new campus becomes its host. If the host leaves, the room closes and everyone can join again through **Play online**. If a guest stops sending updates for 15 seconds, their spot becomes available.

The **Public** button shows the roster. Use it to hide a player's text and bubbles, copy a public link, or leave. A link points to a public campus number on this site. It never reserves a spot. Older two-player links open the public join screen.

## Getting around

- Move with **WASD** or the **arrow keys**. Hold **Shift** to run. Drag to look around and scroll to zoom. Inside a building, use **V** to switch between first and third person.
- Press **Space** to jump. You can jump up to 120 ms after leaving a ledge or press jump just before landing. Try the steps at the open-air theatre.
- Press **F** or select **Fly** to take off. Hold **Space** to rise or **C** to descend. Release both to hover. **F** or **Land** turns gravity back on. Roofs, raised platforms and ceilings limit movement. Respawning, fast travel and entering or leaving a building reset flight. The tour disables flight.
- On a phone, drag the left joystick farther to move faster. Use the outer edge to sprint. Drag elsewhere on the scene to look around. Tap **Jump** on the right. During flight, hold **Rise** or **Down**.
- The camera moves closer near walls and the avatar fades as it approaches the lens. Collision uses simplified building shapes. Small decorative objects such as foliage, signs and railings may still intersect the view.

## Avatars and gestures

Choose **Menu → Avatar → Characters** to preview Mira, Kai, Tara, Dev, Yuki or Arjun. Each portrait starts a fully editable look. The campus uses smaller characters while the wardrobe keeps a close view for editing.

Open **Avatar** to change your hoodie, trousers, backpack, hairstyle, hair color, skin tone and eyewear. Drag the preview or use the arrows to rotate it. **Reset** restores the last saved look. **Save look** applies your choices, shares them with the campus and saves them in this browser when storage is available. Closing the window discards edits.

Open **Emotes** or press **G** on the ground. Choose **Say hi**, **Clap**, **Salute** or **Cheer** for a short gesture. Choose **Sit** or press **X** to sit down. Press **X** again or move to stand up. Sitting here is a ground pose. It does not reserve a game table.

Dance anywhere from the same menu. Walking, jumping or flying cancels the campus dance. On the AB2 stage your selected dance resumes when you stop moving. Press **1** through **8** for Bounce, Shuffle, Wave, Spin, Disco, Sway, High step or Robot. Use **0** to stop.

## AB2 stage

Choose **AB2 stage** to arrive on the outdoor platform, or go to AB2 and walk across the road opposite the portico. The stage has steps on every side. Walk off or use **Step off** to leave. The stage is an original addition to the game.

- **Group** puts you in a shared routine that changes moves every eight beats. Dhol Rush includes Bhangra, Baraat and Jhatka. Choose any of them on the stage or in **Emotes** for a solo move.
- The campus host keeps the shared timeline even when away from AB2. Stage visitors can request the next song. The host controls shared pause and resume. Guests can mute locally. A browser may require a tap on **Play** before it allows audio.
- **My song** plays a file only on your device. Select **Shared** or **Group** to return to the campus music. No local file or file name is sent to peers.
- The platform lights follow the shared timeline. A guest estimates host time from recent round trips, gradually corrects small playback differences and seeks after a large change. Device latency and network conditions still affect timing.

## Rendering

New arrivals and respawns face AB2 from the plaza. AB1 remains on the map. From the boys’ hostels, walk through either lane of the southern checkpoint and follow the curved red shed to the rear roadside pavement. Cross the road and use **E** at any of the four AB2 corners or the side door. The two checkpoint terminals are decorative and never access a camera or collect biometric data. The wall, huts and door are approximate reconstructions.

Touch devices and compact windows use a smaller shadow map and a limited render pixel count. The game adjusts mobile resolution after a sustained frame rate change. Distant tree foliage is culled in groups. Graphics settings are chosen when the page loads.

## Privacy and current limits

PeerJS uses browser-to-browser WebRTC connections. Joining can reveal IP addresses to the host or a connected player. The host receives and relays guest state and messages. Use a nickname and keep personal information out of chat. Names are unverified. The game has no persistent accounts or chat database. It does not provide centralized moderation.

## Nearby voice

The microphone next to the message field opens the same voice controls. A green background means the microphone is live. Tap again to disconnect. This leaves any unsent chat message intact.

Voice starts off for each session. Open **Voice off** and choose **Listen only** to hear nearby voices without granting microphone access. **Turn mic on** lets you speak and hear others. Click **Mic on** to stop the microphone and leave voice. If you are listening, click **Listening** to leave or turn your mic on.

- Voice participants connect directly via PeerJS. The host distributes connection addresses to voice participants. Audio is full volume up to three game units, fades with distance and becomes silent at 30. The game closes out-of-range calls and reconnects when players come back. When several players come into range at once, outgoing voice calls start at least 400 ms apart. A full room can take a few seconds to connect. Distance is calculated from game positions, so avoid sharing personal information.
- Open **Public** to see who has joined voice. **Mute** silences one player on your device. **Hide chat** controls that player's text separately. Muting someone does not mute your microphone.
- The host can choose **Kick**, then **Confirm kick**. This disconnects the player from the current room and releases their spot. It does not ban them from rejoining.
- Choose Girls’ hostels on the map. Follow the red shed on the right toward Hostel Block 1. Walk up to a table or use Games to sit or watch. Standing up or disconnecting ends that round and frees your seat. In solo mode both games have a computer opponent.
- Tic-tac-toe seats two. Ludo seats two to four. The first seated player starts Ludo. A six releases a piece and grants another roll. Stars are safe, captures send opponents back to the yard, and all four pieces need exact rolls to finish. Each public campus host checks seats and turns, rolls the dice and sends both boards to spectators and late arrivals.

## Build

Use Node.js 22 or newer. Run these commands from the project folder.

```sh
npm install
npm run build
```

Serve `dist/` over HTTP on localhost for testing or HTTPS for remote play. Keep the assets, credits and licenses with the build. Multiplayer requires access to the PeerJS signaling service. Separate origins, including different localhost ports, have independent public campuses. Phase 8 adds host-controlled game tables. Public links keep the same campus number. Refresh older tabs after updating the build so all players join the same version.

## Source

- `src/main.js` connects all features and runs the animation loop.
- `world.js`, `buildCampus.js`, `forecourt.js` and `createInteriors.js` build the scene, campus and rooms.
- `avatar.js`, `student.js` and `animation.js` manage the shared model, individual materials and joint animation.
- `appearance.js`, `wardrobe.js` and `emotes.js` define avatar choices, the rotating preview and gestures.
- `controls.js` and `navigation.js` manage input, cameras, map and tour.
- `physics.js` handles acceleration, jumping, flight, collision and camera distance.
- `net.js` manages public matchmaking and host relay. `protocol.js` validates player and host messages.
- `players.js` manages remote avatars and labels. `motion.js` interpolates poses and snaps across teleports.
- `stage.js` builds the outdoor stage. `stageTime.js` handles timing and `club.js` controls playback and dance selection.
- `rooms.js`, `ui.js`, `chat.js`, `voice.js` and `games.js` handle the corresponding controls and features.

## Verification

- `npm test` runs the packet, roster, public-link, capacity, interpolation, voice, movement, camera, avatar and animation unit tests.
- `npm run test:browser` starts a temporary local server and uses three Chrome tabs and synthetic microphones. It checks the tour, map, interiors, public matching, shared links, movement, relayed flight, outfit editing, saved choices, relayed poses and gestures, emulated multitouch gestures, text rendering, hiding messages, three-way voice, listen-only mode, distance, muting, host removal, games, stage access, shared music, group dances and disconnects.
- `npm run test:capacity` runs 31 network clients in Chrome without rendering 31 scenes. It checks the 30-player limit, relayed outfits and poses, audio from one guest reaching 29 listeners and overflow into a second public campus.

The browser checks require Google Chrome and internet access. Build first to refresh the playable bundle.

## Owner dashboard
Open /chu on the game site or multiplayer host. The original /admin route still works on Railway. Get a code, open Approve dashboard in GitHub Actions on main, paste only your own code, and return to the page. Codes expire after ten minutes. A successful GitHub identity check grants that browser twelve hours of access, or until sign-out or restart. The workflow requires the original repository and owner numeric IDs. No repository secret or personal access token is needed.

Stats, reports, and logins live only in memory. Export snapshots before restarting. Time buckets use India time. Visit IDs are random per browser in local storage and the server remembers up to 50,000 IDs. Page opens within five seconds count once. Returning means visiting or joining on a later date. Public joins include reconnects. Activity counters track starts. Area counters sample every ten seconds. Client traffic and error events are best-effort and may include bots. The dashboard retains the latest 100 reports, with reported nickname, campus, reason and time. It keeps no chat text or voice recording. Removal ends that session only.

Use ?utm_source=reddit on campaign links. The local Node server is for gameplay testing. Production telemetry is enabled only on the published site. The Docker build runs npm run build.

### Railway hosting

The canonical game URL is https://vitverse-campus-production.up.railway.app/ and the dashboard is at /chu. Railway builds the root Dockerfile from main. The production service settings specify node server.js and a /healthz check with a 90-second timeout. The Node server serves dist, multiplayer, analytics and the owner dashboard together. Run npm ci, npm run build and npm start locally. Keep the old Sites publication active for Reddit links. Its homepage forwards visitors with their query string and campus fragment. The Bun function build is retained for rollback only.

### Campus controls

After approval, choose **Play as admin** and join a public campus within two minutes. The single-use link grants the winged character and ADMIN label for that connection only. Launch again to rejoin as admin. Signing out or session expiry disconnects the admin character.

**Pause for maintenance** disconnects everyone on the public multiplayer server and blocks joins. **Reopen campus** allows new joins. Players must reconnect. The pause is held in server memory and clears on restart. Solo play stays available.

Drag the lower-right corner of chat or focus it and press arrow keys. Double-click the corner to reset the saved size.

### Satellite layout

The historic aerial references guide the building footprints. The newer track and covered paths stay in place. Use Map → Special Block, then walk through the south arcade and across the courtyard to reach the residence. Special Block has three accessible levels. The covered walk by AB1 reaches Mayuri café. Teal uniforms and NPC badges distinguish simulated students from connected players. At most two walkers appear nearby on desktop and one on touch devices classified as mobile.

### Walk-in hostels and confessions

Walk toward a hostel or café entrance on foot. The threshold transfers you into its interior. Walk to the far lift to switch floors or return through the lobby exit. Hostel entrances keep your walking direction and held keys or joystick active. No Enter button is needed. Look for the framed lobby entrance, use the numbered bedroom doorways or open Menu → Rooms for shortcuts. Floor 1 is an approximate layout shared across blocks with separate multiplayer positions. Run node tests/walkIn.js in Chrome to check the walk-in routes.

Use Menu → Confessions to read public notes or submit one while online. An owner reviews submissions at /chu before publication. The server holds at most 80 notes in memory and clears them on restart. Names and player IDs are omitted from the notes. The board is shared across campuses.
