export const sections = [
  { id: 'work-experience', name: 'Work Experience' },
  { id: 'research', name: 'Research' },
  { id: 'projects', name: 'Projects' },
  { id: 'skills', name: 'Skills' },
  { id: 'contact', name: 'Contact' }
];

export function readRoute(hash) {
  const route = hash.replace(/^#\/?/, '').toLowerCase();
  if (route === 'galaxy') return 'universe';
  return route === 'universe' || sections.some(section => section.id === route) ? route : 'home';
}

export function enter(route) {
  return {route, phase: route === 'home' ? 'home' : route === 'universe' ? 'map' : 'section', generation: 0};
}

export function journey(state, event) {
  if (event.type === 'complete') {
    if (event.generation !== state.generation) return state;
    const phase = {opening: 'map', focusing: 'section', closing: 'home'}[state.phase];
    return phase ? {...state, phase} : state;
  }
  if (event.type !== 'navigate' || event.route === state.route) return state;
  const route = readRoute(event.route);
  let phase = enter(route).phase;
  if (route === 'home') phase = 'closing';
  else if (route === 'universe' && ['home','closing'].includes(state.phase)) phase = 'opening';
  else if (state.phase === 'map' && phase === 'section') phase = 'focusing';
  return {route, phase, generation: state.generation + 1};
}
