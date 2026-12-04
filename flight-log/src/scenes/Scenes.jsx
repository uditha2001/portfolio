import { useLayoutEffect, useRef } from 'react';
import { shipArt } from '../assets.js';
import SpaceWeather from './SpaceWeather.jsx';
import PlanetPortrait from './PlanetPortrait.jsx';
import './scenes.css';

const imageUrl = id => './art/universe/' + id + '.webp';

function SceneTitle({ title, subtitle }) {
  return <div className="universe-title">
    <div className="title-rails"><h1 className="scene-heading" tabIndex={-1}>{title}</h1></div>
    <p><i aria-hidden="true">✦</i>{subtitle}<i aria-hidden="true">✦</i></p>
  </div>;
}

export function HomeScene({ crew, bubble }) {
  return <section aria-label="Terralis, home" className="universe-scene terralis-home">
    <div className="home-art" aria-hidden="true">
      <img className="home-sky" src={imageUrl('terralis-sky')} alt="" fetchPriority="high" />
      <SpaceWeather/>
      <img className="home-ground" src={imageUrl('terralis-ground')} alt="" fetchPriority="high" />
    </div>
    <SceneTitle title="TERRALIS" subtitle="My portfolio universe" />
    {crew}
    <div className="home-transmission">{bubble}</div>
  </section>;
}

function GalaxyEnvironment() {
  return <div className="galaxy-environment" aria-hidden="true">
    <div className="galaxy-stars" />
    <img className="galaxy-nebula" src={imageUrl('galaxy-nebula')} alt="" />
    <SpaceWeather/>
    <img className="galaxy-horizon" src={imageUrl('galaxy-horizon')} alt="" />
    <img className="galaxy-rock rock-near" src={imageUrl('asteroid')} alt="" />
    <img className="galaxy-rock rock-far" src={imageUrl('asteroid')} alt="" />
  </div>;
}

function stepFocus(event, index, total) {
  const next = { ArrowRight: (index + 1) % total, ArrowLeft: (index + total - 1) % total,
    Home: 0, End: total - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  event.currentTarget.parentElement.children[next]?.focus();
}

export function GalaxyScene({ destinations, selected, onSelect, onDepart, bubble, focusId, active, quality, arriving }) {
  const list = useRef(null);
  const shipDock = useRef(null);
  useLayoutEffect(() => {
    if (!focusId || selected) return;
    const target = list.current?.querySelector('#planet-' + CSS.escape(focusId));
    target?.focus({ preventScroll: true });
    if (target && list.current.scrollWidth > list.current.clientWidth)
      list.current.scrollLeft = target.offsetLeft - (list.current.clientWidth - target.offsetWidth) / 2;
  }, [focusId,selected]);

  useLayoutEffect(() => {
    if (!selected) return;
    const rail = list.current;
    const button = document.getElementById('planet-' + selected);
    const planet = button.querySelector('.planet-portrait');
    const dock = shipDock.current;
    if (rail.scrollWidth > rail.clientWidth) {
      const bounds = button.getBoundingClientRect();
      rail.scrollLeft += bounds.left + bounds.width / 2 - rail.getBoundingClientRect().left - rail.clientWidth / 2;
    }
    // Measure the stationary dock and the portrait, never the animated ship or its label.
    const plotCourse = () => {
      const start = dock.getBoundingClientRect();
      const end = planet.getBoundingClientRect();
      const dx = end.left + end.width / 2 - start.left - start.width / 2;
      const dy = end.top + end.height / 2 - start.top - start.height / 2;
      const bearing = Math.atan2(dy, dx) * 180 / Math.PI + 10;
      dock.style.setProperty('--course-x', dx + 'px');
      dock.style.setProperty('--course-y', dy + 'px');
      dock.style.setProperty('--course-heading', bearing + 'deg');
      dock.style.setProperty('--approach-scale', Math.min(.32,end.width * .27 / start.width));
    };
    plotCourse();
    const observer = new ResizeObserver(plotCourse);
    [dock,planet,rail,dock.parentElement].forEach(element => observer.observe(element));
    rail.addEventListener('scroll',plotCourse,{passive:true});
    return () => { observer.disconnect(); rail.removeEventListener('scroll',plotCourse); };
  }, [selected]);

  return <section aria-label="Galaxy navigation" className="universe-scene galaxy-map">
    <GalaxyEnvironment />
    <SceneTitle title="EXPLORE MY UNIVERSE" subtitle="Choose a planet to discover more" />
    <div className="map-orbits" aria-hidden="true"><i/><i/><i/></div>
    <nav className="planet-navigation" ref={list} aria-label="Planetary destinations">
      {destinations.map((destination, i) => (
        <button type="button" key={destination.id} id={'planet-' + destination.id}
          className="planet-choice" style={{ '--planet-color': destination.color }}
          aria-label={destination.category + ' — ' + destination.name}
          aria-disabled={Boolean(selected)} data-selected={selected === destination.id}
          onClick={() => { if (!selected) onSelect(destination.id); }}
          onKeyDown={event => stepFocus(event, i, destinations.length)}>
          <span className="planet-category">{destination.category}</span>
          <span className="planet-connector" aria-hidden="true" />
          <span className="planet-portrait"><PlanetPortrait id={destination.id} active={active} quality={quality}/></span>
          <span className="planet-plaque">{destination.name}</span>
        </button>
      ))}
    </nav>
    <div className="galaxy-crew" ref={shipDock} data-flying={Boolean(selected)}>
      <div className="galaxy-course" onAnimationEnd={event => {
      if (event.target === event.currentTarget && event.animationName === 'map-depart') onDepart();
      }}>
      <div className="galaxy-ship"><div className="galaxy-engine" aria-hidden="true" />
        <img width="550" height="310" src={shipArt} alt="Uditha aboard his starship" />
      </div>
    </div></div>
    <div className="galaxy-transmission">{bubble}</div>
    {arriving && <p className="course-status" role="status">Arriving at {arriving}…</p>}
  </section>;
}

export function DestinationScene({ destination, onReturn, active, quality }) {
  return <section className="universe-scene destination-scene" style={{ '--planet-color': destination.color }}
             aria-label={destination.name + ', ' + destination.category}>
    <GalaxyEnvironment />
    <div className="destination-center">
      <div className="destination-portrait"><PlanetPortrait id={destination.id} active={active} quality={quality}/></div>
      <SceneTitle title={destination.name} subtitle={destination.category} />
      <button type="button" className="destination-return" onClick={onReturn}>Return to galaxy</button>
    </div>
  </section>;
}

