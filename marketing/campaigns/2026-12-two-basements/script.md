# Two basements: reel script

24.9 seconds, 1080x1920. Voice: Kokoro `am_michael`, speed 1.05. The words are in `lines.txt`; exact times are in `voice.js`.

| Time | Voice | On screen |
| --- | --- | --- |
| 0.0 | You can't be in two basements at once. | Snowy Chicago night, two houses cut away to the basement. The line is the headline from the first frame. |
| 2.3 | You're working on one furnace. | Camera drops into the left basement. The owner works, his phone on the toolbox behind him. |
| 4.2 | Across town, another one just quit. | Camera crosses town, past the van. The other furnace sputters, dies and ices over. The customer's phone lights up. |
| 6.9 | Your phone rings. | A blue line runs over the roofs to the owner's phone. It rings (sound). |
| 8.3 | You can't get to it. | Closer. It keeps ringing; he keeps working. Second ring. |
| 10.6 | Our AI picks up in your shop's name. | The call goes up into the sky to the AutomateCo mark. "Example call · 9:14 PM", then three short messages. |
| 13.7 | It books the job, and texts you the details. | The job slides into the open 10:30 PM slot, then a silver line drops to the owner's phone: "Job booked". |
| 17.0 | Hear it yourself. | Camera pulls back to both houses. Logo. |
| 18.5 | Call, and pretend your heat's out. | (708) 286-5133, then "Two weeks free". |
| 20.5 | Seven oh eight, two eight six, fifty-one thirty-three. | Each part of the number turns blue as it's said. Held to the end. |

Blue is the customer, silver is AutomateCo. The call, address and times are made up and labelled "Example call" the whole time they show.

**Sound:** our own, made with ffmpeg in `make-audio.sh`: phone bell, wind, the furnace stopping, three soft ticks. No music.

**Remake it** (from this folder): `bash make-audio.sh`, then
`node ../../studio/render.mjs reel.html --out reel.mp4 --audio mix.wav`

The picture in `reel.html` is a copy of `houses.svg`. If the still's drawing changes, the reel doesn't change by itself.
