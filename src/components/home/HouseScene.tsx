import './house.css';

/** Punkt auf der rechten Dachfläche; das Koordinatensystem liegt am First und folgt der Dachneigung. */
const ROOF = 'translate(320 110) rotate(40.2)';

const heatWaves = [
  'M176 200c-9-13 9-19 0-33s9-19 0-32',
  'M228 156c-9-13 9-19 0-33s9-19 0-32',
  'M372 120c-9-13 9-19 0-33s9-19 0-32',
  'M438 176c-9-13 9-19 0-33s9-19 0-32',
  'M148 316c-13 9-19-9-33 0s-19-9-32 0',
  'M148 420c-13 9-19-9-33 0s-19-9-32 0',
  'M492 316c13-9 19 9 33 0s19 9 32 0',
];

/** Hausquerschnitt; `step` 0 = unsaniert, danach kommt je Schritt ein Bauteil dazu. */
const HouseScene = ({ step }: { step: number }) => (
  <svg
    viewBox="60 40 520 520"
    className="house h-full w-full"
    data-insulated={step >= 1}
    data-glazed={step >= 2}
    data-heatpump={step >= 3}
    data-solar={step >= 4}
    role="img"
    aria-label="Querschnitt eines Hauses, das Schritt für Schritt gedämmt wird und neue Fenster, eine Wärmepumpe und eine Solaranlage bekommt"
  >
    {/* Himmel und Boden */}
    <circle className="house-sun" cx="528" cy="106" r="30" />
    <path className="house-hill" d="M-200 470c120-62 230-70 340-34s240 18 330-14 220-20 360 48z" />
    <rect className="house-earth" x="-200" y="470" width="1040" height="140" />
    <g className="house-tree">
      <path d="M100 470v-62" />
      <circle cx="100" cy="384" r="32" />
      <circle cx="82" cy="404" r="20" />
      <circle cx="120" cy="406" r="18" />
    </g>

    {/* Wärmeverlust */}
    <g className="house-loss">
      {heatWaves.map((d, i) => (
        <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * -0.45}s` }} />
      ))}
    </g>

    {/* Schornstein */}
    <g className="house-smoke">
      <circle cx="276" cy="78" r="8" />
      <circle cx="276" cy="78" r="11" />
      <circle cx="276" cy="78" r="9" />
    </g>
    <path className="house-chimney" d="M264 94h24v56h-24z" />

    {/* Räume */}
    <path className="house-attic" d="M182 252 320 134l138 118z" />
    <rect className="house-room" x="180" y="252" width="280" height="108" />
    <rect className="house-room house-room-alt" x="180" y="360" width="280" height="110" />
    <rect className="house-cellar" x="180" y="470" width="280" height="74" />

    <path className="house-pipe house-flue" d="M276 500V146" />

    {/* Dachboden */}
    <g className="house-furniture">
      <path className="house-wood" d="M262 226h34v24h-34zM300 232h26v18h-26z" />
      <path className="house-line" d="M262 238h34M313 232v18" />
    </g>

    {/* Fenster */}
    {[
      [206, 280, 58, 44],
      [378, 280, 58, 44],
      [206, 390, 58, 44],
    ].map(([x, y, w, h]) => (
      <g key={`${x}-${y}`} className="house-window">
        <rect className="house-pane" x={x} y={y} width={w} height={h} rx="1" />
        <path className="house-bars" d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} />
        <path className="house-shine" d={`M${x + 8} ${y + h - 8}l20-28M${x + 20} ${y + h - 8}l20-28`} />
        <rect className="house-frame" x={x} y={y} width={w} height={h} rx="1" />
      </g>
    ))}

    {/* Obergeschoss: Schlafzimmer und Arbeitszimmer */}
    <g className="house-furniture">
      <path className="house-textile" d="M196 342c0-6 4-9 10-9h66c8 0 12 5 12 12v8h-88z" />
      <path className="house-paper" d="M198 326h20c4 0 6 3 6 7h-26z" />
      <path className="house-wood" d="M192 320h5v38h-5zM196 350h92v4h-92zM284 344h5v14h-5z" />
      <path className="house-wood" d="M366 334h82v5h-82zM372 339h4v19h-4zM438 339h4v19h-4z" />
      <path className="house-paper" d="M392 316h30v17h-30z" />
      <path className="house-textile" d="M346 322h5v18h16v4h-21z" />
      <path className="house-line" d="M352 344v14M364 344v14" />
    </g>
    <path className="house-wall-thin" d="M318 254v104" />

    {/* Erdgeschoss: Wohnen und Treppe */}
    <g className="house-furniture">
      <path className="house-wood" d="M290 466V376h40v90z" />
      <path className="house-door" d="M296 466v-84h28v84z" />
      <circle className="house-knob" cx="319" cy="428" r="2" />
      <path className="house-textile" d="M346 432c0-7 4-10 10-10h64c6 0 10 3 10 10v26h-84z" />
      <path className="house-cushion" d="M354 440h33v11h-33zM389 440h33v11h-33z" />
      <path className="house-line" d="M352 458v8M424 458v8M443 466v-62" />
      <path className="house-lamp" d="M434 404l5-16h8l5 16z" />
      <path className="house-wood" d="M196 448h72v4h-72zM202 452h4v14h-4zM258 452h4v14h-4z" />
      <circle className="house-textile" cx="222" cy="444" r="5" />
    </g>

    {/* Keller: alter Kessel, später Pufferspeicher */}
    <g className="house-boiler">
      <rect x="250" y="492" width="52" height="48" rx="2" />
      <path className="house-flame" d="M276 532c-9 0-13-6-10-13 2-5 7-7 7-14 7 4 7 8 9 11 5 7 3 16-6 16z" />
    </g>
    <g className="house-tank">
      <rect x="256" y="484" width="40" height="56" rx="10" />
      <path className="house-line" d="M264 500h24M264 512h24" />
    </g>
    <g className="house-furniture">
      <path className="house-wood" d="M352 500h92v3h-92zM352 522h92v3h-92zM352 490h3v50h-3zM441 490h3v50h-3z" />
      <path className="house-paper" d="M362 486h14v14h-14zM382 490h10v10h-10zM404 508h22v14h-22z" />
    </g>

    {/* Dämmung */}
    <g className="house-insulation">
      <path d="M186 254 320 140l134 114" pathLength={1} />
      <path d="M161 266v204" pathLength={1} />
      <path d="M479 266v204" pathLength={1} />
      <path d="M182 479h276" pathLength={1} />
    </g>

    {/* Tragwerk und Dach */}
    <path className="house-wall" d="M174 262v284M466 262v284M168 544h304" />
    <path className="house-slab" d="M174 252h292M174 360h292M174 470h292" />
    <path className="house-roof" d="M134 268 320 110l186 158" />

    {/* Wärmepumpe */}
    <g className="house-heatpump">
      <path className="house-pipe" d="M506 460H462M462 460v36H298" />
      <rect x="500" y="418" width="66" height="50" rx="4" />
      <circle className="house-grille" cx="526" cy="443" r="17" />
      <path className="house-fan" d="M526 443c-3-9 1-14 5-14s4 9-5 14zm0 0c9-3 14 1 14 5s-9 4-14-5zm0 0c3 9-1 14-5 14s-4-9 5-14zm0 0c-9 3-14-1-14-5s9-4 14 5z" />
      <path className="house-line" d="M552 430v26M558 430v26" />
    </g>

    {/* Solaranlage */}
    <g transform={ROOF} className="house-solar">
      {[0, 1, 2, 3].map((i) => (
        <g key={i} style={{ transitionDelay: `${i * 110}ms` }}>
          <rect x={24 + i * 49} y={-21} width="45" height="9" rx="1.5" />
          <path d={`M${39 + i * 49} -21v9M${54 + i * 49} -21v9`} />
        </g>
      ))}
    </g>
  </svg>
);

export default HouseScene;
