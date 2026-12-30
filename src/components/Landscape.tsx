export function Landscape({
  day,
  code,
  twilight,
}: {
  day: boolean;
  code: number;
  twilight: boolean;
}) {
  const wet = code >= 51,
    cloudy = code >= 3,
    storm = code >= 95;
  const sky = storm
    ? ["#748493", "#a3b7c7", "#c1d4e0"]
    : twilight
      ? ["#8a9bbf", "#f4b3a1", "#ffe2a8"]
      : day
        ? cloudy
          ? ["#88b1c9", "#d5e5eb", "#f8ddb7"]
          : ["#7fc3ee", "#c2e4f2", "#ffe2ae"]
        : ["#172c52", "#3b5991", "#ab90b5"];
  const hills = day
    ? ["#93b6c8", "#6998ac", "#407793", "#23536c", "#183d52"]
    : ["#6b789a", "#515f87", "#394c74", "#273958", "#172943"];
  return (
    <svg
      className="scene"
      viewBox="0 0 820 340"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          {sky.map((color, i) => (
            <stop key={color} offset={i * 0.45} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id="haze">
          <stop stopColor={day ? "#d6ebf7" : "#20395d"} />
          <stop
            offset=".48"
            stopColor={day ? "#d6ebf7" : "#20395d"}
            stopOpacity="0"
          />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#fff7d7" stopOpacity=".76" />
          <stop offset="1" stopColor="#fff7d7" stopOpacity="0" />
        </radialGradient>
        <g id="tree" fill={hills[4]}>
          <path d="M-7 0Q-3-40-6-62L-46-91L-35-88L-5-71L-19-104L-12-103L0-77L23-105L29-104L7-73L50-91L58-91L4-64Q1-44 8 0Z" />
          {Array.from({ length: 46 }, (_, i) => {
            const x = 80 * Math.sin(i * 8.9);
            return (
              <ellipse
                key={i}
                cx={x}
                cy={-111 + Math.abs(x) * 0.25 + 6 * Math.sin(i * 1.7)}
                rx={12 + (i % 10)}
                ry={5 + (i % 7)}
              />
            );
          })}
        </g>
      </defs>
      <rect width="820" height="340" fill="url(#sky)" />
      {!day &&
        Array.from({ length: 56 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 193) % 820}
            cy={(i * i * 3) % 135}
            r={(i % 3) * 0.45 + 0.4}
            fill="white"
            opacity=".63"
          />
        ))}
      <circle cx="590" cy="99" r="135" fill="url(#halo)" />
      <circle
        opacity={cloudy ? 0.12 : 1}
        cx="590"
        cy="99"
        r="43"
        fill={day ? "#fff4c7" : "#fffde8"}
      />
      {day &&
        code !== 0 &&
        [
          [-10, 6],
          [285, 26],
          [565, 96],
          [685, 0],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={"translate(" + x + " " + y + ")"}
            fill="white"
            opacity=".57"
            d="M0 50Q30 44 52 46Q75 32 97 39Q130 15 155 43Q179 42 197 51Z"
          />
        ))}
      {cloudy && (
        <g fill={storm ? "#586e86" : day ? "#e5f0f4" : "#6e81aa"}>
          {storm && (
            <path d="M570 107l-24 39h16l-9 27 37-41h-21l17-25" fill="#fff1a6" />
          )}
          <path d="M375 114Q401 92 461 95Q495 62 535 78Q580 17 641 69Q674 54 710 100L772 114Z" />
          <path d="M450 124Q501 117 552 121L692 125Z" />
          {Array.from({ length: wet ? 24 : 0 }, (_, i) => (
            <path
              key={i}
              stroke={day ? "#52758c" : "#b4c9e4"}
              opacity=".5"
              d={
                "M" +
                (474 + ((i * 47) % 218)) +
                " " +
                (130 + ((i * 19) % 57)) +
                "l-4 10"
              }
            />
          ))}
        </g>
      )}
      <path
        fill={hills[0]}
        d="M0 187L290 176 374 157 400 163 477 128 524 154 543 152 641 192 730 140 820 157V340H0Z"
      />
      <path
        fill={hills[1]}
        d="M0 190L226 168 293 195 422 165 455 177 521 156 613 190 732 154 820 132V340H0Z"
      />
      <path fill={hills[2]} d="M0 199Q200 155 405 206T820 170V340H0Z" />
      <path fill={hills[3]} d="M0 247Q200 198 380 231T820 202V340H0Z" />
      <use href="#tree" transform="translate(686 263) scale(1.03)" />
      <use href="#tree" transform="translate(471 296) scale(.4)" />
      <use href="#tree" transform="translate(539 286) scale(.23)" />
      <path fill={hills[4]} d="M0 315Q267 271 397 288T630 263T820 238V340H0Z" />
      {Array.from({ length: 85 }, (_, i) => (
        <ellipse
          key={i}
          cx={540 + i * 3.5}
          cy={285 - i * 0.59}
          rx={4 + (i % 9)}
          ry={(i % 6) + 1}
          fill={hills[4]}
        />
      ))}
      {day &&
        !wet &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            transform={
              "translate(" + (430 + i * 25) + " " + [80, 67, 86][i] + ")"
            }
            stroke="#345875"
            strokeWidth="2"
            fill="none"
            d="M0 0Q5-1 9 4Q11 0 18-2"
          />
        ))}
      <rect width="820" height="340" fill="url(#haze)" />
    </svg>
  );
}
