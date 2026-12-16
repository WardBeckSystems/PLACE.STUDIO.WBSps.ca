# PLACE.STUDIO.WBSps.ca

The **STUDIO** of the Ward-Beck XTM (the footer's MIX drop-up): like the STAGE, a place to mix in, here the live room
seen through the control room glass: its wood floor, the panels on its walls, the monitors on the console under the glass.

| | |
|---|---|
| Where a position stands | Across is left … right on the front speakers. How far from the glass (from the mics) is how much of the **room** is heard with it: close it is dry, at the back wall it is in the room. The room is all round: in 4.0 and 5.1 the surrounds carry it. |
| How tall it stands | How loud: flat = OFF … +10 dB. |

The bucket is ten modules: the STUDIO eight wide (M456), the POSITION picked (M456B) and the MASTER (M477).
`web/index.ts` is the place; the bucket, faces and hand are the XTM's venue kit (`src/modules/venue`). The Audio Tap
mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca) `rust/venues`, `/api/studio`: a small room reverb, four damped combs and two all-passes a side) to
`wbs-studio-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`STUDIO`: its shape, home positions, speakers and floor) and its view (`StudioView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
