import { useEffect, useRef } from 'react';
import { shipArt } from './assets.js';

export default function StarshipLoadingTransition({ target, onReady }) {
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus({preventScroll:true});
    // Show the flight handoff, then mount the interactive map. Each portrait
    // owns its image and can arrive independently of navigation.
    let complete = false;
    const finish = () => {
      if (complete) return;
      complete = true;
      onReady(target);
    };
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(finish); });
    const deadline = setTimeout(finish, 120);
    return () => { complete = true; cancelAnimationFrame(frame); clearTimeout(deadline); };
  }, [target,onReady]);
  return <main className="travel-screen" aria-labelledby="flight-heading">
    <div className="sliding-stars" aria-hidden="true"/>
    <div className="flight-center">
      <div className="flight-ship"><span aria-hidden="true"/><img src={shipArt} alt="Uditha piloting his starship"/></div>
      <h1 ref={heading} id="flight-heading" tabIndex="-1">Entering the galaxy...</h1>
      <div className="flight-meter" role="progressbar" aria-label="Loading the galaxy map"><i/></div>
    </div>
  </main>;
}
