// The camera's path. x, y: the middle of the view, in the picture (0 to 1). z: how close. d: a real push in, near things grow faster than far ones.
// tx, ty: a real slide sideways, far things move against near ones. soft: how far the phone falls out of focus. haze: how far the room behind it does; it also keeps edges from tearing in a big push. light: how bright the room is.
window.SHOTS = (T) => [
  { t: 0, x: .5, y: .465, z: 1.08, tx: -.024, d: .03, light: 1 },                                             // the phone rings
  { t: T.lines[2].start - .15, x: .482, y: .449, z: 1.2, tx: .03, d: .12, light: 1, even: 1 },
  { t: T.pick - .15, x: .51, y: .437, z: 1.28, tx: .012, d: .08, soft: 5, light: 1.03 },                         // "Leave it": over to his hands
  { t: T.text - .12, x: .535, y: .433, z: 1.35, tx: -.02, d: .07, soft: 6, light: 1.05, even: 1 },
  { t: T.text + .42, x: .293, y: .462, z: 2.06, tx: .125, d: .20, light: .92, haze: 10 },                                 // the text lands
  { t: T.lines[5].start - .22, x: .293, y: .46, z: 2.14, tx: .14, d: .22, light: .92, haze: 10, even: 1 },
  { t: T.lines[5].start + .55, x: .5, y: .465, z: 1.12, tx: .02, d: .04, light: 1.05 },                        // he never stood up
  { t: T.end, x: .505, y: .462, z: 1.17, tx: -.006, d: .07, light: 1.05, even: 1 },
  { t: T.end + .4, x: .5, y: .47, z: 1.32, tx: -.006, d: .10, light: .10 },                                    // the ask, held still
  { t: T.stop + .1, x: .5, y: .47, z: 1.33, tx: -.006, d: .10, light: .10, even: 1 },
];
