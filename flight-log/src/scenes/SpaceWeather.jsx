const meteors = [
  [10, 3, 7, -0.4], [43, 2, 9, -4.2], [77, 8, 8, -2.6],
  [96, 21, 11, -6.8], [36, 32, 9, -1.3], [67, 24, 12, -9.1]
];
const rocks = [
  [13, 23, 31, -11, 22], [30, 12, 46, -23, 11], [89, 41, 39, -17, 32]
];

export default function SpaceWeather() {
  return <div className="space-weather" aria-hidden="true">
    {meteors.map(([x,y,period,delay]) => <i key={x} className="meteor" style={{
      left: x+'%', top: y+'%', animationDuration: period+'s', animationDelay: delay+'s'
    }}/>)}
    {rocks.map(([x,y,period,delay,size]) => <span className="drifting-asteroid" key={x} style={{
      left: x+'%', top: y+'%', width: size+'px', animationDuration: period+'s', animationDelay: delay+'s'
    }}><img src="./art/universe/asteroid.webp" alt=""/></span>)}
  </div>;
}
